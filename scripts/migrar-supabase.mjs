// Copia única de datos desde el Postgres anterior (Supabase) a MySQL/MariaDB.
// Se ejecuta en el build solo si existe ORIGEN_DATABASE_URL y la copia no está hecha
// (marca "copia.supabase" en AuditLog). Después hay que quitar ORIGEN_DATABASE_URL.
import pg from "pg";
import { PrismaClient } from "@prisma/client";

const origen = process.env.ORIGEN_DATABASE_URL;
if (!origen) process.exit(0);

const prisma = new PrismaClient();
const MARCA = "copia.supabase";

function urlsCandidatas(raw) {
  // El host directo de Supabase solo tiene IPv6; probamos también los poolers IPv4.
  const lista = [raw];
  try {
    const u = new URL(raw);
    const m = u.hostname.match(/^db\.([a-z0-9]+)\.supabase\.co$/);
    if (m) {
      for (const pool of ["aws-0-us-east-2", "aws-1-us-east-2"]) {
        const p = new URL(raw);
        p.hostname = `${pool}.pooler.supabase.com`;
        p.port = "5432";
        if (!decodeURIComponent(p.username).includes(".")) p.username = `${decodeURIComponent(u.username)}.${m[1]}`;
        lista.push(p.toString());
      }
    }
  } catch {}
  return lista;
}

async function conectar() {
  let ultimo;
  for (const url of urlsCandidatas(origen)) {
    const c = new pg.Client({ connectionString: url, ssl: url.includes("localhost") || url.includes("127.0.0.1") ? false : { rejectUnauthorized: false }, connectionTimeoutMillis: 15000 });
    try {
      await c.connect();
      console.log("[migrar] conectado a", new URL(url).hostname);
      return c;
    } catch (e) {
      ultimo = e;
      console.log("[migrar] sin conexión con", new URL(url).hostname, "-", e.message);
    }
  }
  throw ultimo;
}

function convertir(valor, tipo) {
  if (valor === null || valor === undefined) return null;
  if (tipo === "json" || tipo === "jsonb") return JSON.stringify(valor);
  if (Array.isArray(valor)) return JSON.stringify(valor);
  return valor;
}

async function main() {
  const hecha = await prisma.auditLog.findFirst({ where: { action: MARCA } }).catch(() => null);
  if (hecha) {
    console.log("[migrar] la copia ya se hizo; quita ORIGEN_DATABASE_URL.");
    return;
  }
  const src = await conectar();
  const { rows: tablas } = await src.query(
    `select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE' and table_name <> '_prisma_migrations'`
  );
  const destino = new Set(
    (await prisma.$queryRawUnsafe("select table_name as t from information_schema.tables where table_schema = database()")).map((r) => r.t ?? r.TABLE_NAME)
  );
  const datos = [];
  for (const { table_name: t } of tablas) {
    if (!destino.has(t)) {
      console.log(`[migrar] ${t}: no existe en MySQL, se omite`);
      continue;
    }
    const { rows: cols } = await src.query(
      `select column_name, data_type from information_schema.columns where table_schema='public' and table_name=$1 order by ordinal_position`,
      [t]
    );
    const destCols = new Set(
      (await prisma.$queryRawUnsafe("select column_name as c from information_schema.columns where table_schema = database() and table_name = ?", t)).map((r) => r.c ?? r.COLUMN_NAME)
    );
    const usar = cols.filter((c) => destCols.has(c.column_name));
    const { rows } = await src.query(`select * from "${t}"`);
    datos.push({ t, usar, rows });
  }
  await src.end();

  await prisma.$transaction(
    async (tx) => {
      await tx.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS=0");
      for (const { t } of datos) await tx.$executeRawUnsafe(`DELETE FROM \`${t}\``);
      for (const { t, usar, rows } of datos) {
        if (!rows.length) continue;
        const nombres = usar.map((c) => `\`${c.column_name}\``).join(",");
        const lote = 50;
        for (let i = 0; i < rows.length; i += lote) {
          const trozo = rows.slice(i, i + lote);
          const marcas = trozo.map(() => `(${usar.map(() => "?").join(",")})`).join(",");
          const valores = trozo.flatMap((r) => usar.map((c) => convertir(r[c.column_name], c.data_type)));
          await tx.$executeRawUnsafe(`INSERT INTO \`${t}\` (${nombres}) VALUES ${marcas}`, ...valores);
        }
        console.log(`[migrar] ${t}: ${rows.length}`);
      }
      await tx.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS=1");
      await tx.auditLog.create({ data: { action: MARCA, module: "sistema", entity: "database", actorEmail: "sistema" } });
    },
    { timeout: 300000, maxWait: 30000 }
  );
  console.log("[migrar] copia terminada");
}

main()
  .catch((e) => {
    console.error("[migrar] ERROR", e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
