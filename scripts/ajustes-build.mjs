// Ajustes puntuales de la configuración del negocio al desplegar.
// AJUSTE_NEGOCIO='{"email":"ventas@yahiarte.com"}' mezcla esos campos en el ajuste "business".
// Sin la variable no hace nada. Quitarla después del despliegue.
import { PrismaClient } from "@prisma/client";

const raw = process.env.AJUSTE_NEGOCIO;
if (!raw) process.exit(0);

const prisma = new PrismaClient();
try {
  const cambios = JSON.parse(raw);
  const actual = await prisma.setting.findUnique({ where: { key: "business" } });
  const valor = { ...(actual?.value && typeof actual.value === "object" ? actual.value : {}), ...cambios };
  await prisma.setting.upsert({ where: { key: "business" }, update: { value: valor }, create: { key: "business", value: valor } });
  console.log("[ajustes] business actualizado:", Object.keys(cambios).join(", "));
} catch (e) {
  console.error("[ajustes] no se aplicó:", e.message);
} finally {
  await prisma.$disconnect();
}
