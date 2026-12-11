// Ajustes puntuales de la configuración del negocio al desplegar.
// AJUSTE_NEGOCIO='{"email":"ventas@yahiarte.com"}' mezcla esos campos en el ajuste "business".
// Sin la variable no hace nada. Quitarla después del despliegue.
import { PrismaClient } from "@prisma/client";

const raw = process.env.AJUSTE_NEGOCIO;

const prisma = new PrismaClient();
try {
  // Pedro (dic 2026): mientras no exista ventas@yahiarte.com, el correo del negocio vuelve a ser el Gmail que
  // tenía puesto en el panel. Solo cambia ese valor exacto, así que no pisa otro correo que se ponga después.
  const negocio = await prisma.setting.findUnique({ where: { key: "business" } });
  if (negocio?.value && typeof negocio.value === "object" && negocio.value.email === "ventas@yahiarte.com") {
    await prisma.setting.update({ where: { key: "business" }, data: { value: { ...negocio.value, email: "yahiarte02@gmail.com" } } });
    console.log("[ajustes] correo del negocio devuelto a yahiarte02@gmail.com");
  }
  // Pedro (10 dic 2026): el envío de correos sale por ahora de su Gmail. Se deja puesto el servidor y el usuario;
  // la contraseña de aplicación la escribe él en Administración → Configuración → Envío de correos.
  // Solo actúa si todavía no hay ninguna contraseña guardada, así que no pisa lo que se configure en el panel.
  const smtp = await prisma.setting.findUnique({ where: { key: "smtp" } });
  const smtpValor = smtp?.value && typeof smtp.value === "object" ? smtp.value : null;
  if (!smtpValor?.passEnc) {
    const valor = { host: "smtp.gmail.com", port: 587, user: "pedrocollazo1988@gmail.com", fromName: smtpValor?.fromName || "Yahi@rte" };
    await prisma.setting.upsert({ where: { key: "smtp" }, update: { value: valor }, create: { key: "smtp", value: valor } });
    console.log("[ajustes] SMTP preparado con Gmail (falta la contraseña de aplicación)");
  }
  if (!raw) throw Object.assign(new Error("sin AJUSTE_NEGOCIO"), { silencioso: true });
  const cambios = JSON.parse(raw);
  const actual = await prisma.setting.findUnique({ where: { key: "business" } });
  const valor = { ...(actual?.value && typeof actual.value === "object" ? actual.value : {}), ...cambios };
  await prisma.setting.upsert({ where: { key: "business" }, update: { value: valor }, create: { key: "business", value: valor } });
  console.log("[ajustes] business actualizado:", Object.keys(cambios).join(", "));
} catch (e) {
  if (!e.silencioso) console.error("[ajustes] no se aplicó:", e.message);
} finally {
  await prisma.$disconnect();
}
