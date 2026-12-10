// Datos iniciales de la tienda al desplegar (compra como invitado, entregas en Artemisa y citas).
// Es idempotente: cada bloque se marca en AuditLog y no se repite, así que lo que Pedro cambie
// después en el panel (activar otras zonas, editar tipos de cita, etc.) no se pisa.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const MARCA = "datos-tienda";

async function hecho(accion) {
  return Boolean(await prisma.auditLog.findFirst({ where: { module: MARCA, action: accion } }));
}
async function marcar(accion, after) {
  await prisma.auditLog.create({ data: { actorEmail: "sistema@build", module: MARCA, action: accion, after: after ?? undefined } });
  console.log(`[datos-tienda] ${accion}`);
}

try {
  // 1) Pedro (10 dic 2026): por ahora solo envíos en el municipio Artemisa. Las demás zonas se desactivan una vez.
  if (!(await hecho("zonas-artemisa-v1"))) {
    const provincia = await prisma.province.findUnique({ where: { slug: "artemisa" }, include: { municipalities: true } });
    const municipio = provincia?.municipalities.find((m) => m.slug === "artemisa");
    if (provincia && municipio) {
      const zona = await prisma.zone.findFirst({ where: { municipalityId: municipio.id } });
      const datos = { provinceId: provincia.id, municipalityId: municipio.id, shippingFeeUsd: 5, estimatedDays: 2, active: true, disabledUntil: null };
      const artemisa = zona
        ? await prisma.zone.update({ where: { id: zona.id }, data: datos })
        : await prisma.zone.create({ data: { ...datos, name: "Entrega estándar" } });
      const apagadas = await prisma.zone.updateMany({ where: { id: { not: artemisa.id }, active: true }, data: { active: false } });
      await marcar("zonas-artemisa-v1", { zona: artemisa.id, desactivadas: apagadas.count });
    } else {
      console.log("[datos-tienda] falta la provincia o el municipio Artemisa; se reintentará en el próximo build");
    }
  }

  // 2) Punto de recogida en el local.
  if (!(await hecho("recogida-v1"))) {
    if ((await prisma.pickupLocation.count({ where: { active: true } })) === 0) {
      const negocio = await prisma.setting.findUnique({ where: { key: "business" } });
      const direccion = (negocio?.value && typeof negocio.value === "object" && negocio.value.address) || "Artemisa, Cuba";
      await prisma.pickupLocation.create({ data: { name: "Local de Yahi@rte en Artemisa", address: String(direccion), hours: "Lun a sáb, 9:00 – 18:00", active: true } });
    }
    await marcar("recogida-v1");
  }

  // 3) Días cerrados que antes estaban escritos en el código (src/data/zones.ts).
  if (!(await hecho("cierres-v1"))) {
    const dias = [["2026-12-25", "Navidad"], ["2026-12-31", "Fin de año"], ["2027-01-01", "Año nuevo"], ["2027-02-14", "San Valentín"]];
    for (const [dia, motivo] of dias) {
      const date = new Date(`${dia}T17:00:00Z`); // mediodía en Cuba
      await prisma.blockedDate.upsert({ where: { date }, update: {}, create: { date, reason: motivo, type: "general" } });
    }
    await marcar("cierres-v1");
  }

  // 4) Cupón de primera compra que anuncia la cabecera (HOLA5).
  if (!(await hecho("cupon-hola5-v1"))) {
    const existe = await prisma.coupon.findUnique({ where: { code: "HOLA5" } });
    if (!existe) {
      const desde = new Date();
      const hasta = new Date(desde.getTime() + 5 * 365 * 86_400_000);
      await prisma.coupon.create({ data: { code: "HOLA5", type: "percentage", value: 5, validFrom: desde, validTo: hasta, firstPurchaseOnly: true, maxUsesPerCustomer: 1, active: true } });
    }
    await marcar("cupon-hola5-v1");
  }

  // 5) Tipos de cita y kits de ejemplo (los kits quedan inactivos hasta poner precio y foto).
  if (!(await hecho("citas-v1"))) {
    const tipos = [
      { slug: "asesoria-decoracion", nameEs: "Asesoría de decoración", nameEn: "Decoration consultation", descriptionEs: "Cuéntanos tu idea y te proponemos colores, flores y montaje con presupuesto.", descriptionEn: "Tell us your idea and we will suggest colors, flowers and setup with a quote.", mode: "slot", durationMin: 45, bufferMin: 15, capacityPerDay: 6, autoConfirm: false, position: 1 },
      { slug: "visita-local", nameEs: "Visita al local", nameEn: "Store visit", descriptionEs: "Ven a ver piezas, cajas y muestras con calma.", descriptionEn: "Come and see pieces, boxes and samples.", mode: "slot", durationMin: 30, bufferMin: 0, capacityPerDay: 8, autoConfirm: true, position: 2 },
      { slug: "aparta-tu-fecha", nameEs: "Aparta tu fecha (evento)", nameEn: "Hold your date (event)", descriptionEs: "Reserva el día de tu evento. Te contactamos para el presupuesto y la seña.", descriptionEn: "Book your event day. We will contact you for the quote and deposit.", mode: "day", durationMin: 60, bufferMin: 0, capacityPerDay: 1, autoConfirm: false, position: 3 },
      { slug: "alquiler-decoracion", nameEs: "Alquiler de decoración", nameEn: "Decoration rental", descriptionEs: "Kits «Decora tú mismo» por días.", descriptionEn: "Do-it-yourself decoration kits by the day.", mode: "day", durationMin: 60, bufferMin: 0, capacityPerDay: 50, autoConfirm: false, position: 9 }
    ];
    for (const tipo of tipos) await prisma.appointmentType.upsert({ where: { slug: tipo.slug }, update: {}, create: tipo });
    const kits = [
      { slug: "kit-mesa-dulce", nameEs: "Kit mesa dulce", nameEn: "Sweet table kit", descriptionEs: "Todo para montar una mesa de dulces bonita en casa.", includesEs: "Mantel y camino de mesa\nBases y bandejas\nLetrero personalizable\nGuirnalda de fondo", position: 1 },
      { slug: "kit-cumpleanos", nameEs: "Kit cumpleaños", nameEn: "Birthday kit", descriptionEs: "Fondo, números y detalles para la foto del cumpleaños.", includesEs: "Panel de fondo\nNúmeros grandes\nArco de globos (globos aparte)\nCentros de mesa", position: 2 }
    ];
    for (const kit of kits) await prisma.rentalKit.upsert({ where: { slug: kit.slug }, update: {}, create: { ...kit, priceUsd: 0, depositUsd: 0, quantity: 1, active: false } });
    await marcar("citas-v1");
  }
} catch (e) {
  console.error("[datos-tienda] no se aplicó:", e.message);
} finally {
  await prisma.$disconnect();
}
