"use server";

import { nextOrderNumber } from "@/lib/order-number";
import { revalidatePath } from "@/lib/memo";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { normalizePersonalization, PERSONALIZATION_SETTING } from "@/lib/personalization";
import { logAudit } from "@/lib/audit";

const str = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const optional = (formData: FormData, key: string) => str(formData, key) || null;
const num = (formData: FormData, key: string, fallback = 0) => {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : fallback;
};
const int = (formData: FormData, key: string, fallback = 0) => Math.trunc(num(formData, key, fallback));
const checked = (formData: FormData, key: string) => ["on", "true", "1"].includes(str(formData, key));
const noon = (value: string) => (value ? new Date(`${value}T12:00:00.000Z`) : null);
const mediaUrl = (value: string | null) => (value && (/^https?:\/\//i.test(value) || value.startsWith("/")) ? value : null);
const slugify = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function touch(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

async function audit(input: Parameters<typeof logAudit>[0]) {
  await logAudit(input);
}

// ---------------------------------------------------------------------------
// Entregas
// ---------------------------------------------------------------------------

export async function saveCourierAction(formData: FormData) {
  const auth = await requirePermission("deliveries.edit");
  const parsed = z
    .object({
      id: z.string().optional(),
      name: z.string().min(2),
      phone: z.string().optional(),
      cost: z.coerce.number().min(0)
    })
    .safeParse({ id: optional(formData, "id") ?? undefined, name: str(formData, "name"), phone: optional(formData, "phone") ?? undefined, cost: num(formData, "cost") });
  if (!parsed.success) redirect("/admin/entregas?error=invalid");
  const data = { name: parsed.data.name, phone: parsed.data.phone || null, costPerDeliveryUsd: parsed.data.cost };
  const courier = parsed.data.id
    ? await prisma.courier.update({ where: { id: parsed.data.id }, data })
    : await prisma.courier.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "deliveries", action: parsed.data.id ? "courier_updated" : "courier_created", entity: "courier", entityId: courier.id, after: data });
  touch("/admin/entregas");
  redirect("/admin/entregas?saved=courier");
}

export async function deleteCourierAction(formData: FormData) {
  const auth = await requirePermission("deliveries.edit");
  const id = str(formData, "id");
  const routes = await prisma.deliveryRoute.count({ where: { courierId: id } });
  if (routes > 0) redirect("/admin/entregas?error=courier-in-use");
  await prisma.courier.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "deliveries", action: "courier_deleted", entity: "courier", entityId: id });
  touch("/admin/entregas");
  redirect("/admin/entregas?saved=courier");
}

export async function saveDeliveryRouteAction(formData: FormData) {
  const auth = await requirePermission("deliveries.edit");
  const date = noon(str(formData, "date"));
  const courierId = str(formData, "courierId");
  const zoneId = str(formData, "zoneId");
  const status = str(formData, "status") || "planned";
  const notes = optional(formData, "notes");
  if (!date || !courierId || !zoneId) redirect("/admin/entregas?error=invalid");
  const route = await prisma.deliveryRoute.upsert({
    where: { date_courierId_zoneId: { date, courierId, zoneId } },
    update: { status, notes },
    create: { date, courierId, zoneId, status, notes }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "deliveries", action: "route_saved", entity: "delivery_route", entityId: route.id, after: { date, courierId, zoneId, status } });
  touch("/admin/entregas");
  redirect("/admin/entregas?saved=route");
}

export async function updateDeliveryRouteAction(formData: FormData) {
  const auth = await requirePermission("deliveries.edit");
  const id = str(formData, "id");
  const status = str(formData, "status");
  const notes = optional(formData, "notes");
  if (!id || !["planned", "dispatched", "completed", "cancelled"].includes(status)) redirect("/admin/entregas?error=invalid");
  await prisma.deliveryRoute.update({ where: { id }, data: { status, notes } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "deliveries", action: "route_status_changed", entity: "delivery_route", entityId: id, after: { status } });
  touch("/admin/entregas");
  redirect("/admin/entregas?saved=route");
}

export async function deleteDeliveryRouteAction(formData: FormData) {
  const auth = await requirePermission("deliveries.edit");
  const id = str(formData, "id");
  await prisma.deliveryRoute.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "deliveries", action: "route_deleted", entity: "delivery_route", entityId: id });
  touch("/admin/entregas");
  redirect("/admin/entregas?saved=route");
}

export async function assignOrderToRouteAction(formData: FormData) {
  const auth = await requirePermission("deliveries.edit");
  const routeId = str(formData, "routeId");
  const orderId = str(formData, "orderId");
  if (!routeId || !orderId) redirect("/admin/entregas?error=invalid");
  const route = await prisma.deliveryRoute.findUnique({ where: { id: routeId } });
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!route || !order) redirect("/admin/entregas?error=invalid");
  const count = await prisma.deliveryRouteOrder.count({ where: { routeId } });
  await prisma.deliveryRouteOrder.upsert({
    where: { orderId },
    update: { routeId, position: count },
    create: { routeId, orderId, position: count }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "deliveries", action: "order_assigned", entity: "order", entityId: orderId, after: { routeId } });
  touch("/admin/entregas", `/admin/pedidos/${orderId}`);
  redirect("/admin/entregas?saved=assigned");
}

export async function removeOrderFromRouteAction(formData: FormData) {
  const auth = await requirePermission("deliveries.edit");
  const id = str(formData, "id");
  const entry = await prisma.deliveryRouteOrder.findUnique({ where: { id } });
  if (!entry) redirect("/admin/entregas?error=invalid");
  await prisma.deliveryRouteOrder.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "deliveries", action: "order_unassigned", entity: "order", entityId: entry.orderId });
  touch("/admin/entregas", `/admin/pedidos/${entry.orderId}`);
  redirect("/admin/entregas?saved=assigned");
}

export async function updateRouteOrderAction(formData: FormData) {
  const auth = await requirePermission("deliveries.edit");
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!id || !["pending", "delivered", "failed", "rescheduled"].includes(status)) redirect("/admin/entregas?error=invalid");
  const entry = await prisma.deliveryRouteOrder.findUnique({ where: { id }, include: { order: true } });
  if (!entry) redirect("/admin/entregas?error=invalid");
  const rescheduledTo = noon(str(formData, "rescheduledTo"));
  const proofUrl = optional(formData, "proofUrl");
  const signatureUrl = optional(formData, "signatureUrl");
  const incidentType = optional(formData, "incidentType");
  const incidentNote = optional(formData, "incidentNote");
  await prisma.$transaction(async (tx) => {
    await tx.deliveryRouteOrder.update({ where: { id }, data: { status, rescheduledTo: status === "rescheduled" ? rescheduledTo : null, proofUrl, signatureUrl, incidentType, incidentNote } });
    if (status === "delivered") {
      await tx.order.update({ where: { id: entry.orderId }, data: { status: "DELIVERED" } });
      await tx.orderStatusHistory.create({ data: { orderId: entry.orderId, fromStatus: entry.order.status, toStatus: "DELIVERED", note: "Entrega confirmada con comprobante", userId: auth.user.id, notifyCustomer: true } });
    }
    if (status === "rescheduled" && rescheduledTo) {
      await tx.order.update({ where: { id: entry.orderId }, data: { deliveryDate: rescheduledTo } });
      await tx.orderStatusHistory.create({ data: { orderId: entry.orderId, fromStatus: entry.order.status, toStatus: entry.order.status, note: "Entrega reprogramada", userId: auth.user.id, notifyCustomer: true } });
    }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "deliveries", action: "route_order_updated", entity: "order", entityId: entry.orderId, after: { status, rescheduledTo, incidentType } });
  touch("/admin/entregas", `/admin/pedidos/${entry.orderId}`);
  redirect("/admin/entregas?saved=delivery");
}

// ---------------------------------------------------------------------------
// Pagos
// ---------------------------------------------------------------------------

export async function reviewPaymentProofAction(formData: FormData) {
  const auth = await requirePermission("payments.confirm");
  const id = str(formData, "id");
  const decision = str(formData, "decision");
  if (!id || !["approve", "reject"].includes(decision)) redirect("/admin/pagos?error=invalid");
  const proof = await prisma.paymentProof.findUnique({ where: { id }, include: { order: true, payment: true } });
  if (!proof) redirect("/admin/pagos?error=invalid");

  if (decision === "approve") {
    let methodId = proof.payment?.methodId ?? null;
    if (!methodId) {
      const method = await prisma.paymentMethod.findFirst({ where: { active: true }, orderBy: { position: "asc" } });
      methodId = method?.id ?? null;
    }
    if (proof.order && methodId) {
      const existing = await prisma.payment.findFirst({ where: { orderId: proof.order.id } });
      if (existing) {
        await prisma.payment.update({ where: { id: existing.id }, data: { status: "PAID", paidAt: new Date(), confirmedById: auth.user.id } });
      } else {
        await prisma.payment.create({ data: { orderId: proof.order.id, methodId, amountUsd: proof.order.totalUsd, status: "PAID", paidAt: new Date(), confirmedById: auth.user.id, proofId: proof.id } });
      }
      await prisma.order.update({
        where: { id: proof.order.id },
        data: { paymentStatus: "PAID", status: ["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW"].includes(proof.order.status) ? "PAID" : proof.order.status }
      });
      await prisma.orderStatusHistory.create({ data: { orderId: proof.order.id, fromStatus: proof.order.status, toStatus: ["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW"].includes(proof.order.status) ? "PAID" : proof.order.status, note: "Comprobante de pago aprobado", userId: auth.user.id, notifyCustomer: true } });
    }
    await prisma.paymentProof.update({ where: { id }, data: { status: "approved", reviewedById: auth.user.id, reason: optional(formData, "reason") } });
    await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "proof_approved", entity: "payment_proof", entityId: id, after: { orderId: proof.orderId } });
  } else {
    await prisma.paymentProof.update({ where: { id }, data: { status: "rejected", reviewedById: auth.user.id, reason: optional(formData, "reason") || "Comprobante rechazado" } });
    if (proof.order) await prisma.order.update({ where: { id: proof.order.id }, data: { paymentStatus: "REVIEW" } });
    await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "proof_rejected", entity: "payment_proof", entityId: id, after: { orderId: proof.orderId } });
  }
  touch("/admin/pagos", "/admin/pedidos");
  redirect("/admin/pagos?saved=proof");
}

export async function recordPaymentAction(formData: FormData) {
  const auth = await requirePermission("payments.edit");
  const orderId = str(formData, "orderId");
  const methodId = str(formData, "methodId");
  const amount = num(formData, "amount");
  const reference = optional(formData, "reference");
  const status = str(formData, "status") || "PAID";
  if (!orderId || !methodId || amount <= 0 || !["PENDING", "REVIEW", "PAID", "PARTIAL"].includes(status)) redirect("/admin/pagos?error=invalid");
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) redirect("/admin/pagos?error=invalid");
  const paymentStatus = status === "PAID" ? "PAID" : status === "PARTIAL" ? "PARTIAL" : status === "REVIEW" ? "REVIEW" : "PENDING";
  await prisma.$transaction(async (tx) => {
    await tx.payment.create({ data: { orderId, methodId, amountUsd: amount, status: status as never, reference, paidAt: status === "PAID" ? new Date() : null, confirmedById: status === "PAID" ? auth.user.id : null } });
    await tx.order.update({ where: { id: orderId }, data: { paymentStatus, status: status === "PAID" && ["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW"].includes(order.status) ? "PAID" : order.status } });
    await tx.orderStatusHistory.create({ data: { orderId, fromStatus: order.status, toStatus: status === "PAID" && ["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW"].includes(order.status) ? "PAID" : order.status, note: `Pago registrado (${status})`, userId: auth.user.id, notifyCustomer: status === "PAID" } });
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "payment_recorded", entity: "order", entityId: orderId, after: { amount, status, reference } });
  touch("/admin/pagos", "/admin/pedidos", `/admin/pedidos/${orderId}`);
  redirect("/admin/pagos?saved=payment");
}

export async function createRefundAction(formData: FormData) {
  const auth = await requirePermission("refunds.issue");
  const orderId = str(formData, "orderId");
  const amount = num(formData, "amount");
  const reason = str(formData, "reason");
  if (!orderId || amount <= 0 || reason.length < 3) redirect("/admin/pagos?error=invalid");
  const refund = await prisma.refund.create({ data: { orderId, amountUsd: amount, reason, status: "pending" } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "refund_requested", entity: "refund", entityId: refund.id, after: { orderId, amount, reason } });
  touch("/admin/pagos");
  redirect("/admin/pagos?saved=refund");
}

export async function decideRefundAction(formData: FormData) {
  const auth = await requirePermission("refunds.issue");
  const id = str(formData, "id");
  const decision = str(formData, "decision");
  if (!id || !["approved", "rejected"].includes(decision)) redirect("/admin/pagos?error=invalid");
  const refund = await prisma.refund.findUnique({ where: { id } });
  if (!refund) redirect("/admin/pagos?error=invalid");
  await prisma.$transaction(async (tx) => {
    await tx.refund.update({ where: { id }, data: { status: decision, approvedById: auth.user.id } });
    if (decision === "approved") {
      await tx.order.update({ where: { id: refund.orderId }, data: { paymentStatus: "REFUNDED" } });
      await tx.orderStatusHistory.create({ data: { orderId: refund.orderId, fromStatus: "PAID", toStatus: "RETURNED", note: `Reembolso aprobado: ${refund.reason}`, userId: auth.user.id, notifyCustomer: true } });
    }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "refund_decided", entity: "refund", entityId: id, after: { decision } });
  touch("/admin/pagos", "/admin/pedidos");
  redirect("/admin/pagos?saved=refund");
}

export async function saveCashCloseAction(formData: FormData) {
  const auth = await requirePermission("payments.edit");
  const date = noon(str(formData, "date"));
  if (!date) redirect("/admin/pagos?error=invalid");
  const opening = num(formData, "opening");
  const cash = num(formData, "cash");
  const deposits = num(formData, "deposits");
  const notes = optional(formData, "notes");
  const difference = cash - deposits - opening;
  const close = await prisma.cashClose.upsert({
    where: { date },
    update: { openingCashUsd: opening, cashReceivedUsd: cash, depositsUsd: deposits, differenceUsd: difference, notes, closedById: auth.user.id },
    create: { date, openingCashUsd: opening, cashReceivedUsd: cash, depositsUsd: deposits, differenceUsd: difference, notes, closedById: auth.user.id }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "cash_close_saved", entity: "cash_close", entityId: close.id, after: { date, difference } });
  touch("/admin/pagos");
  redirect("/admin/pagos?saved=cash");
}

export async function togglePaymentMethodAction(formData: FormData) {
  const auth = await requirePermission("payments.edit");
  const id = str(formData, "id");
  const method = await prisma.paymentMethod.findUnique({ where: { id } });
  if (!method) redirect("/admin/pagos?error=invalid");
  await prisma.paymentMethod.update({ where: { id }, data: { active: !method.active } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "method_toggled", entity: "payment_method", entityId: id, before: { active: method.active }, after: { active: !method.active } });
  // Un método apagado desaparece al momento del carrito, las políticas, las preguntas frecuentes y el pie.
  touch("/admin/pagos", "/admin/configuracion");
  revalidatePath("/", "layout");
  redirect(str(formData, "back") === "configuracion" ? "/admin/configuracion?saved=pagos" : "/admin/pagos?saved=method");
}

// Recogida en el local: se enciende y apaga como un método de pago (Pedro, 11 dic 2026).
export async function togglePickupAction(formData: FormData) {
  const auth = await requirePermission("payments.edit");
  const id = str(formData, "id");
  const point = await prisma.pickupLocation.findUnique({ where: { id } });
  if (!point) redirect("/admin/configuracion?error=pickup");
  await prisma.pickupLocation.update({ where: { id }, data: { active: !point.active } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "pickup_toggled", entity: "pickup_location", entityId: id, before: { active: point.active }, after: { active: !point.active } });
  touch("/admin/configuracion");
  revalidatePath("/", "layout");
  redirect("/admin/configuracion?saved=pagos");
}

// Anticipo opcional (Pedro, 12 dic 2026): el cliente puede reservar pagando un % ahora y el resto al recibir.
export async function saveDepositAction(formData: FormData) {
  const auth = await requirePermission("payments.edit");
  const enabled = formData.get("enabled") === "on";
  const percent = Math.max(5, Math.min(90, Math.round(Number(formData.get("percent")) || 25)));
  const before = await prisma.setting.findUnique({ where: { key: "anticipo" } });
  const value = { enabled, percent };
  await prisma.setting.upsert({ where: { key: "anticipo" }, update: { value }, create: { key: "anticipo", value } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "deposit_saved", entity: "setting", entityId: "anticipo", before: before?.value ?? null, after: value });
  touch("/admin/configuracion");
  revalidatePath("/", "layout");
  redirect("/admin/configuracion?saved=pagos");
}

// Listas de Color, Frase, Diseño y Temática que el cliente elige en productos, combos y regalos.
export async function savePersonalizationAction(formData: FormData) {
  const auth = await requirePermission("settings.edit");
  const value = normalizePersonalization({
    colors: str(formData, "colors"),
    phrases: str(formData, "phrases"),
    designs: str(formData, "designs"),
    themes: str(formData, "themes")
  });
  await prisma.setting.upsert({ where: { key: PERSONALIZATION_SETTING }, update: { value }, create: { key: PERSONALIZATION_SETTING, value } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: "personalization_saved", entity: "setting", entityId: PERSONALIZATION_SETTING, after: value });
  touch("/admin/configuracion");
  revalidatePath("/", "layout");
  redirect("/admin/configuracion?saved=personalizacion");
}

// ---------------------------------------------------------------------------
// Marketing
// ---------------------------------------------------------------------------

export async function saveCouponAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const parsed = z
    .object({
      id: z.string().optional(),
      code: z.string().min(2),
      type: z.enum(["percentage", "fixed", "shipping"]),
      value: z.coerce.number().min(0),
      validFrom: z.string(),
      validTo: z.string(),
      minPurchase: z.coerce.number().min(0).optional(),
      maxUses: z.coerce.number().int().min(0).optional(),
      maxUsesPerCustomer: z.coerce.number().int().min(0).optional(),
      firstPurchaseOnly: z.boolean(),
      stackable: z.boolean(),
      active: z.boolean()
    })
    .safeParse({
      id: optional(formData, "id") ?? undefined,
      code: str(formData, "code").toUpperCase(),
      type: str(formData, "type"),
      value: num(formData, "value"),
      validFrom: str(formData, "validFrom"),
      validTo: str(formData, "validTo"),
      minPurchase: num(formData, "minPurchase") || undefined,
      maxUses: int(formData, "maxUses") || undefined,
      maxUsesPerCustomer: int(formData, "maxUsesPerCustomer") || undefined,
      firstPurchaseOnly: checked(formData, "firstPurchaseOnly"),
      stackable: checked(formData, "stackable"),
      active: checked(formData, "active")
    });
  if (!parsed.success) redirect("/admin/marketing?error=invalid");
  const validFrom = noon(parsed.data.validFrom);
  const validTo = noon(parsed.data.validTo);
  if (!validFrom || !validTo) redirect("/admin/marketing?error=invalid");
  const data = {
    code: parsed.data.code,
    type: parsed.data.type,
    value: parsed.data.value,
    validFrom,
    validTo,
    minPurchaseUsd: parsed.data.minPurchase ?? null,
    maxUses: parsed.data.maxUses ?? null,
    maxUsesPerCustomer: parsed.data.maxUsesPerCustomer ?? null,
    firstPurchaseOnly: parsed.data.firstPurchaseOnly,
    stackable: parsed.data.stackable,
    active: parsed.data.active
  };
  const coupon = parsed.data.id
    ? await prisma.coupon.update({ where: { id: parsed.data.id }, data })
    : await prisma.coupon.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: parsed.data.id ? "coupon_updated" : "coupon_created", entity: "coupon", entityId: coupon.id, after: data });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=coupon");
}

export async function toggleCouponAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const id = str(formData, "id");
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) redirect("/admin/marketing?error=invalid");
  await prisma.coupon.update({ where: { id }, data: { active: !coupon.active } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "coupon_toggled", entity: "coupon", entityId: id, after: { active: !coupon.active } });
  touch("/admin/marketing");
  revalidatePath("/", "layout");
  redirect("/admin/marketing?saved=coupon");
}

// Anunciar un cupón en la barra superior de la tienda (solo uno a la vez). Sin anuncio, la barra no muestra descuentos.
export async function toggleAnnounceCouponAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const id = str(formData, "id");
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) redirect("/admin/marketing?error=invalid");
  const current = await prisma.setting.findUnique({ where: { key: "anuncio-cupon" } });
  const announced = (current?.value as { couponId?: string } | null)?.couponId === id;
  if (announced) await prisma.setting.delete({ where: { key: "anuncio-cupon" } });
  else await prisma.setting.upsert({ where: { key: "anuncio-cupon" }, update: { value: { couponId: id }, updatedById: auth.user.id }, create: { key: "anuncio-cupon", value: { couponId: id }, updatedById: auth.user.id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: announced ? "coupon_unannounced" : "coupon_announced", entity: "coupon", entityId: id, after: { code: coupon.code, announced: !announced } });
  touch("/admin/marketing");
  revalidatePath("/", "layout");
  redirect("/admin/marketing?saved=coupon");
}

export async function deleteCouponAction(formData: FormData) {
  const auth = await requirePermission("marketing.delete");
  const id = str(formData, "id");
  const redemptions = await prisma.couponRedemption.count({ where: { couponId: id } });
  if (redemptions > 0) {
    await prisma.coupon.update({ where: { id }, data: { active: false } });
  } else {
    await prisma.coupon.delete({ where: { id } });
  }
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "coupon_deleted", entity: "coupon", entityId: id });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=coupon");
}

export async function saveCampaignAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const name = str(formData, "name");
  const subject = str(formData, "subject");
  if (!name || !subject) redirect("/admin/marketing?error=invalid");
  const scheduledAt = noon(str(formData, "scheduledAt"));
  const campaign = await prisma.campaign.create({
    data: {
      name,
      subject,
      preview: optional(formData, "preview"),
      segmentId: optional(formData, "segmentId"),
      scheduledAt,
      status: str(formData, "status") || "draft"
    }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "campaign_created", entity: "campaign", entityId: campaign.id, after: { name, subject, scheduledAt } });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=campaign");
}

export async function updateCampaignStatusAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!id || !["draft", "scheduled", "sent", "paused"].includes(status)) redirect("/admin/marketing?error=invalid");
  await prisma.campaign.update({ where: { id }, data: { status } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "campaign_status_changed", entity: "campaign", entityId: id, after: { status } });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=campaign");
}

export async function saveSegmentAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const name = str(formData, "name");
  if (!name) redirect("/admin/marketing?error=invalid");
  const segment = await prisma.segment.create({ data: { name, rules: optional(formData, "rules") ? { note: str(formData, "rules") } : undefined, dynamic: true } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "segment_created", entity: "segment", entityId: segment.id, after: { name } });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=segment");
}

export async function moderateReviewAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!id || !["approved", "rejected"].includes(status)) redirect("/admin/marketing?error=invalid");
  await prisma.review.update({ where: { id }, data: { status, featured: checked(formData, "featured") } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "review_moderated", entity: "review", entityId: id, after: { status } });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=review");
}

export async function saveSubscriberAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const email = str(formData, "email").toLowerCase();
  if (!email.includes("@")) redirect("/admin/marketing?error=invalid");
  await prisma.subscriber.upsert({ where: { email }, update: { name: optional(formData, "name"), status: "active", confirmedAt: new Date(), unsubscribedAt: null }, create: { email, name: optional(formData, "name"), source: "admin", consentAt: new Date(), confirmedAt: new Date(), status: "active" } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "subscriber_saved", entity: "subscriber", entityId: email });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=subscriber");
}

// ---------------------------------------------------------------------------
// Contenido
// ---------------------------------------------------------------------------

export async function savePageAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const slug = slugify(str(formData, "slug") || str(formData, "title"));
  const title = str(formData, "title");
  if (!slug || !title) redirect("/admin/contenido?tab=pages&error=invalid");
  const publish = checked(formData, "publish");
  const data = {
    slug,
    locale: str(formData, "locale") || "es",
    title,
    directAnswer: optional(formData, "body"),
    seoTitle: optional(formData, "seoTitle"),
    seoDescription: optional(formData, "seoDescription"),
    canonical: optional(formData, "canonical"),
    noindex: checked(formData, "noindex"),
    publishedAt: publish ? new Date() : null
  };
  const page = id
    ? await prisma.page.update({ where: { id }, data: { ...data, version: { increment: 1 } } })
    : await prisma.page.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: id ? "page_updated" : "page_created", entity: "page", entityId: page.id, after: { slug, title, publish } });
  touch("/admin/contenido", "/admin/seo");
  redirect("/admin/contenido?tab=pages&saved=page");
}

export async function savePostAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const slug = slugify(str(formData, "slug") || str(formData, "title"));
  const title = str(formData, "title");
  const body = str(formData, "body");
  if (!slug || !title || !body) redirect("/admin/contenido?tab=blog&error=invalid");
  const publish = checked(formData, "publish");
  const data = {
    slug,
    title,
    excerpt: optional(formData, "excerpt"),
    body,
    category: optional(formData, "category"),
    coverImage: optional(formData, "coverImage"),
    seoTitle: optional(formData, "seoTitle"),
    seoDescription: optional(formData, "seoDescription"),
    status: publish ? "published" : "draft",
    publishedAt: publish ? new Date() : null
  };
  const post = id ? await prisma.post.update({ where: { id }, data }) : await prisma.post.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: id ? "post_updated" : "post_created", entity: "post", entityId: post.id, after: { slug, title, publish } });
  touch("/admin/contenido", "/admin/seo");
  redirect("/admin/contenido?tab=blog&saved=post");
}

export async function savePortfolioAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const titleEs = str(formData, "titleEs");
  const titleEn = str(formData, "titleEn") || titleEs;
  const coverUrl = str(formData, "coverUrl");
  if (!titleEs || !coverUrl) redirect("/admin/contenido?tab=portfolio&error=invalid");
  const data = {
    titleEs,
    titleEn,
    eventType: str(formData, "eventType") || "social",
    style: optional(formData, "style"),
    colors: optional(formData, "colors"),
    eventDate: noon(str(formData, "eventDate")),
    coverUrl,
    instagramUrl: optional(formData, "instagramUrl"),
    featured: checked(formData, "featured"),
    clientPermission: checked(formData, "clientPermission")
  };
  const item = id ? await prisma.portfolioItem.update({ where: { id }, data }) : await prisma.portfolioItem.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: id ? "portfolio_updated" : "portfolio_created", entity: "portfolio", entityId: item.id, after: { titleEs, eventType: data.eventType } });
  touch("/admin/contenido");
  redirect("/admin/contenido?tab=portfolio&saved=portfolio");
}

export async function saveFaqAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const question = str(formData, "question");
  const answer = str(formData, "answer");
  if (!question || !answer) redirect("/admin/contenido?tab=faqs&error=invalid");
  const data = { topic: optional(formData, "topic"), question, answer, pageKey: optional(formData, "pageKey"), position: int(formData, "position") };
  const faq = id ? await prisma.faq.update({ where: { id }, data }) : await prisma.faq.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: id ? "faq_updated" : "faq_created", entity: "faq", entityId: faq.id, after: { question } });
  touch("/admin/contenido");
  redirect("/admin/contenido?tab=faqs&saved=faq");
}

export async function deleteContentAction(formData: FormData) {
  const auth = await requirePermission("content.delete");
  const type = str(formData, "type");
  const id = str(formData, "id");
  if (!id) redirect("/admin/contenido?error=invalid");
  if (type === "page") await prisma.page.delete({ where: { id } });
  if (type === "post") await prisma.post.delete({ where: { id } });
  if (type === "portfolio") await prisma.portfolioItem.delete({ where: { id } });
  if (type === "faq") await prisma.faq.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "content_deleted", entity: type, entityId: id });
  touch("/admin/contenido");
  redirect("/admin/contenido?saved=deleted");
}

// ---------------------------------------------------------------------------
// Comunicaciones
// ---------------------------------------------------------------------------

export async function saveInboxThreadAction(formData: FormData) {
  const auth = await requirePermission("communications.edit");
  const subject = str(formData, "subject");
  const channel = str(formData, "channel") || "email";
  const body = str(formData, "body");
  if (!subject || !body) redirect("/admin/comunicaciones?error=invalid");
  const thread = await prisma.inboxThread.create({
    data: {
      channel,
      subject,
      customerId: optional(formData, "customerId"),
      assigneeId: optional(formData, "assigneeId"),
      status: "open",
      lastMessageAt: new Date(),
      messages: { create: { direction: "inbound", body, sentAt: new Date() } }
    }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "communications", action: "thread_created", entity: "inbox_thread", entityId: thread.id, after: { subject, channel } });
  touch("/admin/comunicaciones");
  redirect("/admin/comunicaciones?saved=thread");
}

export async function sendInboxMessageAction(formData: FormData) {
  const auth = await requirePermission("communications.edit");
  const threadId = str(formData, "threadId");
  const body = str(formData, "body");
  if (!threadId || !body) redirect("/admin/comunicaciones?error=invalid");
  await prisma.$transaction([
    prisma.inboxMessage.create({ data: { threadId, direction: "outbound", body, authorId: auth.user.id } }),
    prisma.inboxThread.update({ where: { id: threadId }, data: { lastMessageAt: new Date(), status: "open" } })
  ]);
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "communications", action: "message_sent", entity: "inbox_thread", entityId: threadId });
  touch("/admin/comunicaciones");
  redirect("/admin/comunicaciones?saved=message");
}

export async function updateInboxThreadAction(formData: FormData) {
  const auth = await requirePermission("communications.edit");
  const id = str(formData, "id");
  const status = str(formData, "status");
  if (!id || !["open", "pending", "closed"].includes(status)) redirect("/admin/comunicaciones?error=invalid");
  await prisma.inboxThread.update({ where: { id }, data: { status, assigneeId: optional(formData, "assigneeId") } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "communications", action: "thread_updated", entity: "inbox_thread", entityId: id, after: { status } });
  touch("/admin/comunicaciones");
  redirect("/admin/comunicaciones?saved=thread");
}

export async function saveTemplateAction(formData: FormData) {
  const auth = await requirePermission("communications.edit");
  const type = str(formData, "type") || "whatsapp";
  const key = slugify(str(formData, "key") || str(formData, "name"));
  const name = str(formData, "name");
  const body = str(formData, "body");
  if (!key || !name || !body) redirect("/admin/comunicaciones?tab=templates&error=invalid");
  if (type === "email") {
    await prisma.emailTemplate.upsert({ where: { key }, update: { name, subject: str(formData, "subject") || name, html: body, locale: str(formData, "locale") || "es" }, create: { key, name, subject: str(formData, "subject") || name, html: body, locale: str(formData, "locale") || "es" } });
  } else {
    await prisma.whatsAppTemplate.upsert({ where: { key }, update: { name, body, status: str(formData, "status") || "draft" }, create: { key, name, body, status: str(formData, "status") || "draft" } });
  }
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "communications", action: "template_saved", entity: "template", entityId: key, after: { type, name } });
  touch("/admin/comunicaciones");
  redirect("/admin/comunicaciones?tab=templates&saved=template");
}

export async function deleteTemplateAction(formData: FormData) {
  const auth = await requirePermission("communications.delete");
  const type = str(formData, "type");
  const id = str(formData, "id");
  if (type === "email") await prisma.emailTemplate.delete({ where: { id } });
  else await prisma.whatsAppTemplate.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "communications", action: "template_deleted", entity: "template", entityId: id });
  touch("/admin/comunicaciones");
  redirect("/admin/comunicaciones?tab=templates&saved=template");
}

// ---------------------------------------------------------------------------
// Combos
// ---------------------------------------------------------------------------

export async function saveComboAction(formData: FormData) {
  const auth = await requirePermission("combos.edit");
  const id = optional(formData, "id");
  const nameEs = str(formData, "nameEs");
  const nameEn = str(formData, "nameEn") || nameEs;
  const slug = slugify(str(formData, "slug") || nameEs);
  if (!nameEs || !slug) redirect("/admin/combos?error=invalid");
  const data = {
    slug,
    nameEs,
    nameEn,
    descriptionEs: str(formData, "descriptionEs") || nameEs,
    descriptionEn: str(formData, "descriptionEn") || nameEn,
    occasionId: optional(formData, "occasionId"),
    level: str(formData, "level") || "special",
    pricingMode: str(formData, "pricingMode") || "fixed",
    priceUsd: num(formData, "priceUsd") || null,
    priceEssentialUsd: num(formData, "priceEssentialUsd") || null,
    pricePremiumUsd: num(formData, "pricePremiumUsd") || null,
    imageUrl: optional(formData, "imageUrl"),
    icon: optional(formData, "icon") ?? "gift",
    tone: optional(formData, "tone") ?? "sand",
    validFrom: noon(str(formData, "validFrom")),
    validTo: noon(str(formData, "validTo")),
    visible: checked(formData, "visible")
  };
  const combo = id ? await prisma.combo.update({ where: { id }, data }) : await prisma.combo.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "combos", action: id ? "combo_updated" : "combo_created", entity: "combo", entityId: combo.id, after: { slug, nameEs } });
  touch("/admin/combos");
  redirect(id ? `/admin/combos/${id}?saved=combo` : "/admin/combos?saved=combo");
}

export async function addComboItemAction(formData: FormData) {
  const auth = await requirePermission("combos.edit");
  const comboId = str(formData, "comboId");
  const productId = str(formData, "productId");
  const quantity = Math.max(1, int(formData, "quantity", 1));
  if (!comboId || !productId) redirect(`/admin/combos/${comboId}?error=invalid`);
  const item = await prisma.comboItem.create({ data: { comboId, productId, quantity, variantId: optional(formData, "variantId") } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "combos", action: "item_added", entity: "combo", entityId: comboId, after: { productId, quantity, itemId: item.id } });
  touch("/admin/combos", `/admin/combos/${comboId}`);
  redirect(`/admin/combos/${comboId}?saved=item`);
}

export async function removeComboItemAction(formData: FormData) {
  const auth = await requirePermission("combos.edit");
  const id = str(formData, "id");
  const comboId = str(formData, "comboId");
  await prisma.comboItem.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "combos", action: "item_removed", entity: "combo", entityId: comboId });
  touch("/admin/combos", `/admin/combos/${comboId}`);
  redirect(`/admin/combos/${comboId}?saved=item`);
}

export async function toggleComboAction(formData: FormData) {
  const auth = await requirePermission("combos.edit");
  const id = str(formData, "id");
  const combo = await prisma.combo.findUnique({ where: { id } });
  if (!combo) redirect("/admin/combos?error=invalid");
  await prisma.combo.update({ where: { id }, data: { visible: !combo.visible } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "combos", action: "combo_toggled", entity: "combo", entityId: id, after: { visible: !combo.visible } });
  touch("/admin/combos");
  redirect("/admin/combos?saved=combo");
}

// ---------------------------------------------------------------------------
// Inventario
// ---------------------------------------------------------------------------

export async function adjustStockAction(formData: FormData) {
  const auth = await requirePermission("inventory.edit");
  const productId = str(formData, "productId");
  const quantity = int(formData, "quantity");
  const reason = str(formData, "reason") || "Ajuste manual";
  if (!productId || quantity === 0) redirect("/admin/inventario?error=invalid");
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) redirect("/admin/inventario?error=invalid");
  const next = product.stock + quantity;
  if (next < 0) redirect("/admin/inventario?error=negative");
  await prisma.$transaction([
    prisma.product.update({ where: { id: productId }, data: { stock: next } }),
    prisma.stockMovement.create({ data: { productId, type: quantity > 0 ? "in" : "out", quantity, reason, referenceType: "manual", userId: auth.user.id } })
  ]);
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "inventory", action: "stock_adjusted", entity: "product", entityId: productId, before: { stock: product.stock }, after: { stock: next, quantity, reason } });
  touch("/admin/inventario", "/admin/productos", `/admin/productos/${productId}`);
  redirect("/admin/inventario?saved=adjustment");
}

export async function createStockCountAction(formData: FormData) {
  const auth = await requirePermission("inventory.edit");
  const productId = str(formData, "productId");
  const counted = int(formData, "counted");
  if (!productId || counted < 0) redirect("/admin/inventario?error=invalid");
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) redirect("/admin/inventario?error=invalid");
  const difference = counted - product.stock;
  const count = await prisma.$transaction(async (tx) => {
    const created = await tx.stockCount.create({ data: { date: new Date(), status: "completed", userId: auth.user.id } });
    await tx.stockCountItem.create({ data: { stockCountId: created.id, productId, expected: product.stock, counted, difference } });
    await tx.product.update({ where: { id: productId }, data: { stock: counted } });
    if (difference !== 0) await tx.stockMovement.create({ data: { productId, type: "adjustment", quantity: difference, reason: "Conteo físico", referenceType: "stock_count", referenceId: created.id, userId: auth.user.id } });
    return created;
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "inventory", action: "stock_counted", entity: "stock_count", entityId: count.id, before: { stock: product.stock }, after: { counted, difference } });
  touch("/admin/inventario", "/admin/productos", `/admin/productos/${productId}`);
  redirect("/admin/inventario?saved=count");
}

// ---------------------------------------------------------------------------
// SEO
// ---------------------------------------------------------------------------

export async function saveRedirectAction(formData: FormData) {
  const auth = await requirePermission("seo.edit");
  const id = optional(formData, "id");
  const fromPath = str(formData, "fromPath").startsWith("/") ? str(formData, "fromPath") : `/${str(formData, "fromPath")}`;
  const toPath = str(formData, "toPath");
  const statusCode = int(formData, "statusCode", 301);
  if (fromPath === "/" || !toPath || ![301, 302].includes(statusCode)) redirect("/admin/seo?error=invalid");
  const data = { fromPath, toPath, statusCode };
  const redirectRecord = id ? await prisma.redirect.update({ where: { id }, data }) : await prisma.redirect.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "seo", action: id ? "redirect_updated" : "redirect_created", entity: "redirect", entityId: redirectRecord.id, after: data });
  touch("/admin/seo");
  redirect("/admin/seo?saved=redirect");
}

export async function deleteRedirectAction(formData: FormData) {
  const auth = await requirePermission("seo.edit");
  const id = str(formData, "id");
  await prisma.redirect.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "seo", action: "redirect_deleted", entity: "redirect", entityId: id });
  touch("/admin/seo");
  redirect("/admin/seo?saved=redirect");
}

export async function saveAnalyticsAction(formData: FormData) {
  const auth = await requirePermission("seo.edit");
  const provider = str(formData, "provider");
  if (!provider) redirect("/admin/seo?error=invalid");
  const existing = await prisma.analyticsConfig.findFirst({ where: { provider } });
  const data = { provider, trackingId: optional(formData, "trackingId"), enabled: checked(formData, "enabled"), consentRequired: checked(formData, "consentRequired") };
  const config = existing ? await prisma.analyticsConfig.update({ where: { id: existing.id }, data }) : await prisma.analyticsConfig.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "seo", action: "analytics_saved", entity: "analytics_config", entityId: config.id, after: data });
  touch("/admin/seo");
  redirect("/admin/seo?saved=analytics");
}

export async function runSeoAuditAction() {
  const auth = await requirePermission("seo.edit");
  const [products, pages, categories] = await Promise.all([
    prisma.product.findMany({ where: { status: "ACTIVE", deletedAt: null }, select: { id: true, slug: true, nameEs: true, seoTitle: true, seoDescription: true } }),
    prisma.page.findMany({ select: { id: true, slug: true, title: true, seoTitle: true, seoDescription: true } }),
    prisma.category.findMany({ where: { deletedAt: null }, select: { id: true, slug: true, nameEs: true, seoTitle: true, seoDescription: true } })
  ]);
  const checks = [
    ...products.map((item) => ({ ...item, url: `/productos/${item.slug}`, table: "product" })),
    ...pages.map((item) => ({ ...item, url: `/${item.slug}`, table: "page" })),
    ...categories.map((item) => ({ ...item, url: `/catalogo?categoria=${item.slug}`, table: "category" }))
  ];
  const issues = checks
    .map((item) => {
      const missing = [!item.seoTitle && "title", !item.seoDescription && "description"].filter(Boolean);
      return missing.length > 0 ? { url: item.url, entity: item.table, id: item.id, missing } : null;
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item));
  const score = checks.length === 0 ? 100 : Math.round(((checks.length - issues.length) / checks.length) * 100);
  const auditRecord = await prisma.seoAudit.create({ data: { url: "site-wide", score, issues } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "seo", action: "audit_run", entity: "seo_audit", entityId: auditRecord.id, after: { score, issues: issues.length } });
  touch("/admin/seo");
  redirect("/admin/seo?saved=audit");
}

// ---------------------------------------------------------------------------
// Sistema
// ---------------------------------------------------------------------------

export async function resolveErrorAction(formData: FormData) {
  const auth = await requirePermission("system.edit");
  const id = str(formData, "id");
  await prisma.errorLog.update({ where: { id }, data: { resolvedAt: new Date() } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "system", action: "error_resolved", entity: "error_log", entityId: id });
  touch("/admin/sistema");
  redirect("/admin/sistema?saved=error");
}

// ---------------------------------------------------------------------------
// Catálogo
// ---------------------------------------------------------------------------

export async function createProductAction(formData: FormData) {
  const auth = await requirePermission("catalog.edit");
  const nameEs = str(formData, "nameEs");
  const nameEn = str(formData, "nameEn") || nameEs;
  const requestedSlug = str(formData, "slug");
  const baseSlug = slugify(requestedSlug || nameEs);
  const sku = str(formData, "sku").toUpperCase();
  const categoryId = str(formData, "categoryId");
  if (!nameEs || !baseSlug || !sku || !categoryId) redirect("/admin/productos/nuevo?error=invalid");
  const category = await prisma.category.findFirst({ where: { id: categoryId, deletedAt: null }, select: { id: true } });
  if (!category) redirect("/admin/productos/nuevo?error=invalid");
  const price = num(formData, "price");
  if (price <= 0) redirect("/admin/productos/nuevo?error=invalid");

  const [skuConflict, slugConflict] = await Promise.all([
    prisma.product.findFirst({ where: { sku }, select: { id: true } }),
    prisma.product.findFirst({ where: { slug: baseSlug }, select: { id: true } })
  ]);
  if (skuConflict) redirect("/admin/productos/nuevo?error=sku");
  if (requestedSlug && slugConflict) redirect("/admin/productos/nuevo?error=slug");

  let slug = baseSlug;
  if (!requestedSlug) {
    let suffix = 2;
    while (await prisma.product.findFirst({ where: { slug }, select: { id: true } })) slug = `${baseSlug}-${suffix++}`;
  }

  const imageUrls = [...new Set(formData.getAll("imageUrl").map((value) => mediaUrl(String(value).trim())).filter((url): url is string => Boolean(url)))].slice(0, 12);
  const videoUrl = mediaUrl(optional(formData, "videoUrl"));
  const modelUrl = mediaUrl(optional(formData, "modelUrl"));
  const status = (str(formData, "status") || "DRAFT") as never;

  let product;
  try {
    product = await prisma.$transaction(async (tx) => {
      const created = await tx.product.create({
        data: {
          slug,
          sku,
          nameEs,
          nameEn,
          shortEs: str(formData, "shortEs") || nameEs,
          shortEn: str(formData, "shortEn") || nameEn,
          descriptionEs: str(formData, "descriptionEs") || nameEs,
          descriptionEn: str(formData, "descriptionEn") || nameEn,
          priceUsd: price,
          compareAtUsd: num(formData, "compareAt") || null,
          costUsd: num(formData, "cost") || null,
          stock: Math.max(0, int(formData, "stock")),
          lowStockThreshold: Math.max(0, int(formData, "lowStockThreshold", 8)),
          allowBackorder: checked(formData, "allowBackorder"),
          status,
          categoryId,
          videoUrl,
          modelUrl,
          prepDays: Math.max(0, int(formData, "prepDays", 1)),
          seoTitle: optional(formData, "seoTitle"),
          seoDescription: optional(formData, "seoDescription"),
          publishedAt: status === "ACTIVE" ? new Date() : null
        }
      });
      if (imageUrls.length > 0) {
        await tx.productImage.createMany({ data: imageUrls.map((url, index) => ({ productId: created.id, url, alt: nameEs, position: index })) });
      }
      if (created.stock > 0) await tx.stockMovement.create({ data: { productId: created.id, type: "in", quantity: created.stock, reason: "Stock inicial", referenceType: "manual", userId: auth.user.id } });
      return created;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const target = Array.isArray(error.meta?.target) ? error.meta.target.join(",") : "";
      redirect(`/admin/productos/nuevo?error=${target.includes("sku") ? "sku" : "slug"}`);
    }
    throw error;
  }

  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "product_created", entity: "product", entityId: product.id, after: { sku, slug, price } });
  touch("/admin/productos", "/admin/inventario");
  redirect(`/admin/productos/${product.id}`);
}

// ---------------------------------------------------------------------------
// Pedido manual
// ---------------------------------------------------------------------------

export async function createManualOrderAction(formData: FormData) {
  const auth = await requirePermission("orders.create");
  const buyerName = str(formData, "buyerName");
  const buyerPhone = str(formData, "buyerPhone");
  const buyerEmail = optional(formData, "buyerEmail");
  if (!buyerName || !buyerPhone) redirect("/admin/pedidos/nuevo?error=invalid");

  const customerIdInput = optional(formData, "customerId");
  const productIds = formData.getAll("productId").map((value) => String(value));
  const quantities = formData.getAll("quantity").map((value) => Math.max(0, Math.trunc(Number(value) || 0)));
  const products = await prisma.product.findMany({ where: { id: { in: productIds.filter(Boolean) } } });
  const byId = new Map(products.map((product) => [product.id, product]));
  const lines = productIds
    .map((id, index) => {
      const product = byId.get(id);
      if (!product) return null;
      const quantity = quantities[index] ?? 0;
      return quantity > 0 ? { product, quantity } : null;
    })
    .filter((line): line is NonNullable<typeof line> => Boolean(line));
  if (lines.length === 0) redirect("/admin/pedidos/nuevo?error=no-items");

  const customName = optional(formData, "customItemName");
  const customPrice = num(formData, "customItemPrice");
  const customQty = Math.max(1, int(formData, "customItemQuantity", 1));

  const zoneId = optional(formData, "zoneId");
  const zone = zoneId ? await prisma.zone.findUnique({ where: { id: zoneId } }) : null;
  const slotId = optional(formData, "slotId");
  const methodId = optional(formData, "methodId");
  const paid = checked(formData, "paid");
  const discount = Math.max(0, num(formData, "discount"));
  const subtotal = lines.reduce((sum, line) => sum + Number(line.product.priceUsd) * line.quantity, 0) + (customName && customPrice > 0 ? customPrice * customQty : 0);
  const shipping = zone ? Number(zone.shippingFeeUsd) : Math.max(0, num(formData, "shipping"));
  const total = Math.max(0, subtotal - discount + shipping);
  const cost = lines.reduce((sum, line) => sum + Number(line.product.costUsd ?? 0) * line.quantity, 0);

  const customer = customerIdInput
    ? await prisma.customer.update({ where: { id: customerIdInput }, data: { name: buyerName, phone: buyerPhone, email: buyerEmail } })
    : await prisma.customer.create({ data: { name: buyerName, phone: buyerPhone, email: buyerEmail, source: "admin", consentWhatsapp: checked(formData, "consent") } });

  const order = await prisma.$transaction(async (tx) => {
    const numero = await nextOrderNumber(tx);
    const created = await tx.order.create({
      data: {
        code: numero.code,
        year: numero.year,
        seq: numero.seq,
        customerId: customer.id,
        buyerName,
        buyerEmail,
        buyerPhone,
        recipientName: optional(formData, "recipientName"),
        recipientPhone: optional(formData, "recipientPhone"),
        address: optional(formData, "address"),
        provinceId: zone?.provinceId ?? optional(formData, "provinceId"),
        municipalityId: zone?.municipalityId ?? optional(formData, "municipalityId"),
        deliveryDate: noon(str(formData, "deliveryDate")),
        slotId,
        orderType: (str(formData, "orderType") || "SELF") as never,
        channel: "STORE",
        status: paid ? "PAID" : "PENDING",
        paymentStatus: paid ? "PAID" : "PENDING",
        subtotalUsd: subtotal,
        discountUsd: discount,
        shippingUsd: shipping,
        totalUsd: total,
        costUsd: cost,
        notesInternal: optional(formData, "notesInternal"),
        notesCustomer: optional(formData, "notesCustomer"),
        createdById: auth.user.id,
        items: {
          create: lines.map((line) => ({
            productId: line.product.id,
            name: line.product.nameEs,
            quantity: line.quantity,
            unitPriceUsd: line.product.priceUsd,
            costUsd: line.product.costUsd ?? 0
          }))
        }
      }
    });
    if (customName && customPrice > 0) {
      await tx.orderItem.create({ data: { orderId: created.id, name: customName, quantity: customQty, unitPriceUsd: customPrice } });
    }
    await tx.orderStatusHistory.create({ data: { orderId: created.id, toStatus: paid ? "PAID" : "PENDING", note: "Pedido creado manualmente en el panel", userId: auth.user.id } });
    if (methodId) {
      await tx.payment.create({ data: { orderId: created.id, methodId, amountUsd: total, status: paid ? "PAID" : "PENDING", paidAt: paid ? new Date() : null, confirmedById: paid ? auth.user.id : null } });
    }
    await tx.customer.update({
      where: { id: customer.id },
      data: { totalSpentUsd: { increment: paid ? total : 0 }, lastOrderAt: new Date() }
    });
    return created;
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "orders", action: "manual_order_created", entity: "order", entityId: order.id, after: { code: order.code, total, items: lines.length } });
  touch("/admin/pedidos", "/admin");
  redirect(`/admin/pedidos/${order.id}?saved=created`);
}

// Tarjetas regalo: el equipo las emite al confirmar el pago y el código se envía por correo.
export async function issueGiftCardAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const parsed = z
    .object({
      amount: z.coerce.number().min(1).max(5000),
      recipientEmail: z.string().email().optional(),
      from: z.string().max(80).optional(),
      message: z.string().max(300).optional(),
      expires: z.string().optional()
    })
    .safeParse({
      amount: num(formData, "amount"),
      recipientEmail: optional(formData, "recipientEmail") ?? undefined,
      from: optional(formData, "from") ?? undefined,
      message: optional(formData, "message") ?? undefined,
      expires: optional(formData, "expires") ?? undefined
    });
  if (!parsed.success) redirect("/admin/marketing?error=invalid");
  const { giftCardCode, sendGiftCardEmail } = await import("@/lib/gift-cards");
  const expiresAt = parsed.data.expires ? noon(parsed.data.expires) : null;
  let code = giftCardCode();
  while (await prisma.giftCard.findUnique({ where: { code } })) code = giftCardCode();
  const card = await prisma.giftCard.create({
    data: { code, initialBalanceUsd: parsed.data.amount, balanceUsd: parsed.data.amount, recipientEmail: parsed.data.recipientEmail?.toLowerCase() ?? null, expiresAt: expiresAt ?? null, transactions: { create: { amountUsd: parsed.data.amount, type: "issue" } } }
  });
  if (card.recipientEmail) await sendGiftCardEmail(card, parsed.data.from, parsed.data.message);
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "giftcard_issued", entity: "giftCard", entityId: card.id, after: { code, amount: parsed.data.amount, recipientEmail: card.recipientEmail } });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=giftcard");
}

export async function cancelGiftCardAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const id = str(formData, "id");
  await prisma.giftCard.update({ where: { id }, data: { status: "cancelled" } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "giftcard_cancelled", entity: "giftCard", entityId: id });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=giftcard");
}
