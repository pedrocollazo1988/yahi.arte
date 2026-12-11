// Limpieza única antes de enseñar la tienda al cliente (Pedro, 11 dic 2026):
// deja en cero pedidos, pagos, citas, eventos, clientes y accesos.
// Se conservan productos, contenido, cupones, tarjetas regalo, ajustes, zonas y el equipo del panel.
// Antes copia cada tabla a respaldo_20261211_<Tabla> en la misma base. Se marca en AuditLog y no se repite.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const MARCA = "limpieza-gestion-v1";
const SUFIJO = "respaldo_20261211_";

// Orden: hijas antes que madres (además se desactivan las claves foráneas durante el borrado).
const TABLAS = [
  // Pedidos y caja
  "OrderItem", "OrderStatusHistory", "PaymentProof", "Refund", "Payment", "DeliveryRouteOrder",
  "CouponRedemption", "Incident", "Order", "OrderSeries", "CashClose", "GuestCart",
  // Eventos y citas
  "EventPayment", "EventTask", "EventCost", "EventStaff", "EventReview", "Contract",
  "QuoteVersion", "QuoteItem", "Quote", "Event", "EventRequest", "Appointment",
  // Clientes y sus accesos
  "CustomerLoginCode", "CustomerSession", "CustomerAccount", "CustomerAddress", "CustomerDate",
  "LoyaltyTransaction", "LoyaltyAccount", "Referral", "InboxMessage", "InboxThread", "Customer",
  // Accesos al panel (todos tendrán que volver a entrar)
  "Session", "LoginAttempt", "PasswordResetToken", "Notification",
];

const q = (t) => "`" + t + "`";

async function existe(tabla) {
  const filas = await prisma.$queryRawUnsafe(
    "SELECT COUNT(*) AS n FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name = ?",
    tabla,
  );
  return Number(filas[0]?.n ?? 0) > 0;
}

try {
  const hecha = await prisma.auditLog.findFirst({ where: { module: "datos-tienda", action: MARCA } });
  if (hecha) {
    console.log("[limpieza] ya hecha, no se repite");
  } else {
    const resumen = {};
    const tablas = [];
    for (const t of TABLAS) if (await existe(t)) tablas.push(t);

    // 1) Copia de seguridad.
    for (const t of tablas) {
      const copia = SUFIJO + t;
      if (!(await existe(copia))) await prisma.$executeRawUnsafe(`CREATE TABLE ${q(copia)} AS SELECT * FROM ${q(t)}`);
    }
    if (!(await existe(SUFIJO + "GiftCardTransaction"))) {
      await prisma.$executeRawUnsafe(`CREATE TABLE ${q(SUFIJO + "GiftCardTransaction")} AS SELECT * FROM ${q("GiftCardTransaction")}`);
      await prisma.$executeRawUnsafe(`CREATE TABLE ${q(SUFIJO + "AuditLog")} AS SELECT * FROM ${q("AuditLog")}`);
      await prisma.$executeRawUnsafe(`CREATE TABLE ${q(SUFIJO + "StockMovement")} AS SELECT * FROM ${q("StockMovement")}`);
    }

    // 2) Borrado en una sola conexión (las claves foráneas se apagan por sesión).
    await prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS = 0");
      // Reseñas y testimonios son contenido: se quedan, solo pierden el enlace al cliente o pedido.
      await tx.$executeRawUnsafe("UPDATE `Review` SET customerId = NULL, orderId = NULL, eventId = NULL");
      await tx.$executeRawUnsafe("UPDATE `Testimonial` SET customerId = NULL").catch(() => {});
      // Tarjetas regalo: se borran los canjes en pedidos y el saldo vuelve a estar completo.
      const tarjetas = await tx.$queryRawUnsafe("SELECT DISTINCT giftCardId AS id FROM `GiftCardTransaction` WHERE orderId IS NOT NULL");
      resumen.GiftCardTransaction = Number(await tx.$executeRawUnsafe("DELETE FROM `GiftCardTransaction` WHERE orderId IS NOT NULL"));
      for (const { id } of tarjetas) {
        await tx.$executeRawUnsafe("UPDATE `GiftCard` SET balanceUsd = initialBalanceUsd, status = 'active' WHERE id = ? AND status <> 'disabled'", id);
      }
      // Movimientos de existencias de pedidos (las existencias actuales no se tocan).
      resumen.StockMovement = Number(
        await tx.$executeRawUnsafe("DELETE FROM `StockMovement` WHERE referenceType IN ('order', 'Order', 'pedido')"),
      );
      for (const t of tablas) resumen[t] = Number(await tx.$executeRawUnsafe(`DELETE FROM ${q(t)}`));
      // Registro de actividad: se vacía salvo las marcas del sistema que evitan repetir pasos del despliegue.
      resumen.AuditLog = Number(
        await tx.$executeRawUnsafe("DELETE FROM `AuditLog` WHERE module NOT IN ('datos-tienda', 'sistema')"),
      );
      await tx.$executeRawUnsafe("SET FOREIGN_KEY_CHECKS = 1");
    }, { timeout: 120000 });

    await prisma.auditLog.create({
      data: { actorEmail: "sistema@build", module: "datos-tienda", action: MARCA, after: { borrado: resumen, respaldo: SUFIJO + "*" } },
    });
    console.log("[limpieza] hecha", JSON.stringify(resumen));
  }
} catch (e) {
  console.error("[limpieza] falló, no se marca y se reintentará en el próximo build:", e?.message ?? e);
} finally {
  await prisma.$disconnect();
}
