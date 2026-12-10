import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Supabase's session pooler caps a project at 15 clients. Serverless instances
// exhaust that cap quickly with Prisma, so runtime queries use the transaction
// pooler and one connection per instance. Migrations keep using DATABASE_URL.
function runtimeDatabaseUrl() {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;
  try {
    const url = new URL(raw);
    if (url.hostname.includes("pooler.supabase.com") && url.port === "5432") {
      url.port = "6543";
      url.searchParams.set("pgbouncer", "true");
      url.searchParams.set("connection_limit", "1");
    }
    // Hostinger (MySQL compartido) limita las conexiones por usuario. Prisma abre por defecto
    // 2 × núcleos + 1 conexiones y ese servidor tiene decenas de núcleos: el panel, que lanza
    // muchas consultas a la vez, superaba el límite y fallaba con "Can't reach database server".
    if (url.protocol === "mysql:") {
      if (!url.searchParams.has("connection_limit")) url.searchParams.set("connection_limit", process.env.DB_CONNECTION_LIMIT || "5");
      if (!url.searchParams.has("pool_timeout")) url.searchParams.set("pool_timeout", "20");
    }
    return url.toString();
  } catch {
    return raw;
  }
}

const databaseUrl = runtimeDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(databaseUrl ? { datasources: { db: { url: databaseUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
