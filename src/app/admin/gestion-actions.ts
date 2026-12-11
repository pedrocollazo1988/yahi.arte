"use server";

import { revalidatePath } from "@/lib/memo";
import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireAuth, requirePermission } from "@/lib/auth";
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
const slugify = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

function touch(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

async function audit(input: Parameters<typeof logAudit>[0]) {
  await logAudit(input);
}

// Clientes

export async function saveCustomerAction(formData: FormData) {
  const auth = await requirePermission("customers.edit");
  const id = optional(formData, "id");
  const name = str(formData, "name");
  const phone = str(formData, "phone");
  if (!name || !phone) redirect("/admin/clientes?error=invalid");
  const data = {
    name,
    phone,
    email: optional(formData, "email"),
    type: str(formData, "type") || "gifts",
    notes: optional(formData, "notes"),
    consentEmail: checked(formData, "consentEmail"),
    consentWhatsapp: checked(formData, "consentWhatsapp"),
    consentAt: checked(formData, "consentEmail") || checked(formData, "consentWhatsapp") ? new Date() : null
  };
  const customer = id ? await prisma.customer.update({ where: { id }, data }) : await prisma.customer.create({ data: { ...data, source: "admin" } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "customers", action: id ? "customer_updated" : "customer_created", entity: "customer", entityId: customer.id, after: { name, phone, type: data.type } });
  touch("/admin/clientes", "/admin");
  redirect("/admin/clientes?saved=customer");
}

export async function deleteCustomerAction(formData: FormData) {
  const auth = await requirePermission("customers.edit");
  const id = str(formData, "id");
  const customer = await prisma.customer.findUnique({ where: { id }, include: { _count: { select: { orders: true, eventRequests: true } } } });
  if (!customer) redirect("/admin/clientes?error=invalid");
  await prisma.customer.update({ where: { id }, data: { deletedAt: new Date(), anonymizedAt: customer._count.orders > 0 ? new Date() : null } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "customers", action: "customer_deleted", entity: "customer", entityId: id, after: { soft: true, orders: customer._count.orders } });
  touch("/admin/clientes");
  redirect("/admin/clientes?saved=customer");
}

// Eventos

export async function saveEventRequestAction(formData: FormData) {
  const id = optional(formData, "id");
  const auth = await requirePermission(id ? "events.edit" : "events.create");
  const contactName = str(formData, "contactName");
  const email = str(formData, "email");
  const phone = str(formData, "phone");
  const eventType = str(formData, "eventType");
  const eventDate = noon(str(formData, "eventDate"));
  const place = str(formData, "place");
  if (!contactName || !email || !phone || !eventType || !eventDate || !place) redirect("/admin/eventos?error=invalid");
  const data = {
    contactName,
    email,
    phone,
    eventType,
    eventDate,
    startTime: optional(formData, "startTime"),
    place,
    municipalityId: optional(formData, "municipalityId"),
    guests: Math.max(0, int(formData, "guests")),
    style: optional(formData, "style"),
    colors: optional(formData, "colors"),
    budgetUsd: num(formData, "budget") || null,
    priority: str(formData, "priority") || "medium",
    status: (str(formData, "status") || "NEW") as never,
    notes: optional(formData, "notes")
  };
  const request = id
    ? await prisma.eventRequest.update({ where: { id }, data })
    : await prisma.eventRequest.create({ data: { ...data, code: `EV-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`, source: "admin" } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: id ? "event_updated" : "event_created", entity: "event_request", entityId: request.id, after: { contactName, eventType, eventDate } });
  touch("/admin/eventos", "/admin");
  redirect(`/admin/eventos/${request.id}?saved=event`);
}

export async function deleteEventRequestAction(formData: FormData) {
  const auth = await requirePermission("events.delete");
  const id = str(formData, "id");
  const request = await prisma.eventRequest.findUnique({ where: { id }, include: { events: { select: { id: true } } } });
  if (!request) redirect("/admin/eventos?error=invalid");
  try {
    await prisma.$transaction(async (tx) => {
      for (const event of request.events) await tx.event.delete({ where: { id: event.id } });
      await tx.eventRequest.delete({ where: { id } });
    });
  } catch {
    redirect("/admin/eventos?error=in-use");
  }
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: "event_deleted", entity: "event_request", entityId: id });
  touch("/admin/eventos", "/admin");
  redirect("/admin/eventos?saved=event");
}

// Catálogo y pedidos

export async function deleteProductAction(formData: FormData) {
  const auth = await requirePermission("catalog.delete");
  const id = str(formData, "id");
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) redirect("/admin/productos?error=invalid");
  await prisma.product.update({ where: { id }, data: { status: "ARCHIVED", archivedAt: new Date(), deletedAt: new Date() } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "product_deleted", entity: "product", entityId: id, after: { soft: true, sku: product.sku } });
  touch("/admin/productos", "/admin/inventario", "/admin/categorias", "/admin");
  redirect("/admin/productos?saved=product");
}

export async function deleteOrderAction(formData: FormData) {
  const auth = await requirePermission("orders.delete");
  const id = str(formData, "id");
  const order = await prisma.order.findUnique({ where: { id }, include: { _count: { select: { payments: true, refunds: true } } } });
  if (!order) redirect("/admin/pedidos?error=invalid");
  const soft = order._count.payments > 0 || order._count.refunds > 0;
  if (soft) {
    await prisma.order.update({ where: { id }, data: { status: "CANCELLED", cancelledAt: new Date(), cancelReason: "Archivado desde el panel" } });
  } else {
    try {
      await prisma.$transaction(async (tx) => {
        await tx.deliveryRouteOrder.deleteMany({ where: { orderId: id } });
        await tx.paymentProof.deleteMany({ where: { orderId: id } });
        await tx.orderStatusHistory.deleteMany({ where: { orderId: id } });
        await tx.orderItem.deleteMany({ where: { orderId: id } });
        await tx.order.delete({ where: { id } });
      });
    } catch {
      await prisma.order.update({ where: { id }, data: { status: "CANCELLED", cancelledAt: new Date(), cancelReason: "Archivado desde el panel" } });
    }
  }
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "orders", action: "order_deleted", entity: "order", entityId: id, after: { soft } });
  touch("/admin/pedidos", "/admin");
  redirect("/admin/pedidos?saved=order");
}

// Equipo

export async function saveUserAction(formData: FormData) {
  const auth = await requirePermission("team.edit");
  const id = optional(formData, "id");
  const name = str(formData, "name");
  const email = str(formData, "email").toLowerCase();
  const roleId = str(formData, "roleId");
  const status = (str(formData, "status") || "ACTIVE") as never;
  if (!name || !email.includes("@") || !roleId) redirect("/admin/equipo?error=invalid");
  if (id === auth.user.id && status !== "ACTIVE") redirect("/admin/equipo?error=self");
  const password = str(formData, "password");
  if (!id && password.length < 8) redirect("/admin/equipo?error=password");
  const passwordHash = password ? await bcrypt.hash(password, 12) : undefined;
  const data = { name, email, roleId, status, ...(passwordHash ? { passwordHash } : {}) };
  const user = id ? await prisma.user.update({ where: { id }, data }) : await prisma.user.create({ data: { ...data, passwordHash: passwordHash! } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "team", action: id ? "user_updated" : "user_created", entity: "user", entityId: user.id, after: { name, email, roleId, status } });
  touch("/admin/equipo");
  redirect("/admin/equipo?saved=user");
}

export async function deleteUserAction(formData: FormData) {
  const auth = await requirePermission("team.edit");
  const id = str(formData, "id");
  if (id === auth.user.id) redirect("/admin/equipo?error=self");
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) redirect("/admin/equipo?error=invalid");
  if (user.role.key === "OWNER") {
    const owners = await prisma.user.count({ where: { role: { key: "OWNER" }, status: "ACTIVE" } });
    if (owners <= 1) redirect("/admin/equipo?error=last-owner");
  }
  await prisma.$transaction([
    prisma.session.updateMany({ where: { userId: id, revokedAt: null }, data: { revokedAt: new Date() } }),
    prisma.user.update({ where: { id }, data: { status: "SUSPENDED" } })
  ]);
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "team", action: "user_deleted", entity: "user", entityId: id, after: { soft: true, status: "SUSPENDED" } });
  touch("/admin/equipo");
  redirect("/admin/equipo?saved=user");
}

// Pagos

export async function deleteRefundAction(formData: FormData) {
  const auth = await requirePermission("payments.edit");
  const id = str(formData, "id");
  const refund = await prisma.refund.findUnique({ where: { id } });
  if (!refund) redirect("/admin/pagos?error=invalid");
  if (refund.status === "approved") redirect("/admin/pagos?error=refund-approved");
  await prisma.refund.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "refund_deleted", entity: "refund", entityId: id });
  touch("/admin/pagos");
  redirect("/admin/pagos?saved=refund");
}

export async function deleteCashCloseAction(formData: FormData) {
  const auth = await requirePermission("payments.edit");
  const id = str(formData, "id");
  await prisma.cashClose.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "cash_close_deleted", entity: "cash_close", entityId: id });
  touch("/admin/pagos");
  redirect("/admin/pagos?saved=cash");
}

// Marketing

export async function updateCampaignAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const id = str(formData, "id");
  const name = str(formData, "name");
  const subject = str(formData, "subject");
  if (!id || !name || !subject) redirect("/admin/marketing?error=invalid");
  await prisma.campaign.update({ where: { id }, data: { name, subject, preview: optional(formData, "preview"), segmentId: optional(formData, "segmentId"), scheduledAt: noon(str(formData, "scheduledAt")), status: str(formData, "status") || "draft" } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "campaign_updated", entity: "campaign", entityId: id, after: { name, subject } });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=campaign");
}

export async function deleteCampaignAction(formData: FormData) {
  const auth = await requirePermission("marketing.delete");
  const id = str(formData, "id");
  await prisma.campaign.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "campaign_deleted", entity: "campaign", entityId: id });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=campaign");
}

export async function updateSegmentAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const id = str(formData, "id");
  const name = str(formData, "name");
  if (!id || !name) redirect("/admin/marketing?error=invalid");
  await prisma.segment.update({ where: { id }, data: { name, rules: optional(formData, "rules") ? { note: str(formData, "rules") } : undefined } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "segment_updated", entity: "segment", entityId: id, after: { name } });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=segment");
}

export async function deleteSegmentAction(formData: FormData) {
  const auth = await requirePermission("marketing.delete");
  const id = str(formData, "id");
  const campaigns = await prisma.campaign.count({ where: { segmentId: id } });
  if (campaigns > 0) redirect("/admin/marketing?error=segment-in-use");
  await prisma.segment.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "segment_deleted", entity: "segment", entityId: id });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=segment");
}

export async function updateSubscriberAction(formData: FormData) {
  const auth = await requirePermission("marketing.edit");
  const id = str(formData, "id");
  const email = str(formData, "email").toLowerCase();
  if (!id || !email.includes("@")) redirect("/admin/marketing?error=invalid");
  const nextStatus = str(formData, "status") || "active";
  await prisma.subscriber.update({ where: { id }, data: { email, name: optional(formData, "name"), status: nextStatus, confirmedAt: nextStatus === "active" ? new Date() : null, unsubscribedAt: nextStatus === "unsubscribed" ? new Date() : null } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "subscriber_updated", entity: "subscriber", entityId: id, after: { email } });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=subscriber");
}

export async function deleteSubscriberAction(formData: FormData) {
  const auth = await requirePermission("marketing.delete");
  const id = str(formData, "id");
  await prisma.subscriber.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "subscriber_deleted", entity: "subscriber", entityId: id });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=subscriber");
}

export async function deleteReviewAction(formData: FormData) {
  const auth = await requirePermission("marketing.delete");
  const id = str(formData, "id");
  await prisma.review.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "marketing", action: "review_deleted", entity: "review", entityId: id });
  touch("/admin/marketing");
  redirect("/admin/marketing?saved=review");
}

// Combos e inventario

export async function deleteComboAction(formData: FormData) {
  const auth = await requirePermission("combos.edit");
  const id = str(formData, "id");
  const items = await prisma.comboItem.count({ where: { comboId: id } });
  const used = await prisma.orderItem.count({ where: { comboId: id } });
  if (used > 0) {
    await prisma.combo.update({ where: { id }, data: { visible: false } });
  } else {
    await prisma.$transaction([prisma.comboItem.deleteMany({ where: { comboId: id } }), prisma.combo.delete({ where: { id } })]);
  }
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "combos", action: "combo_deleted", entity: "combo", entityId: id, after: { soft: used > 0, items } });
  touch("/admin/combos");
  redirect("/admin/combos?saved=combo");
}

// Avisos y tareas personales

export async function markNotificationReadAction(formData: FormData) {
  const auth = await requireAuth();
  const id = str(formData, "id");
  await prisma.notification.updateMany({ where: { id, userId: auth.user.id }, data: { readAt: new Date() } });
  touch("/admin", "/admin/notificaciones");
  redirect("/admin/notificaciones?saved=read");
}

export async function deleteNotificationAction(formData: FormData) {
  const auth = await requireAuth();
  const id = str(formData, "id");
  await prisma.notification.deleteMany({ where: { id, userId: auth.user.id } });
  touch("/admin", "/admin/notificaciones");
  redirect("/admin/notificaciones?saved=deleted");
}

export async function saveTaskAction(formData: FormData) {
  const auth = await requireAuth();
  const id = optional(formData, "id");
  const title = str(formData, "title");
  if (!title) redirect("/admin/tareas?error=invalid");
  const due = optional(formData, "dueAt");
  const data = {
    title,
    description: optional(formData, "description"),
    priority: (str(formData, "priority") || "MEDIUM") as never,
    status: (str(formData, "status") || "TODO") as never,
    dueAt: due ? new Date(due) : null,
    assigneeId: auth.user.id
  };
  const task = id ? await prisma.task.update({ where: { id, assigneeId: auth.user.id }, data }) : await prisma.task.create({ data: { ...data, createdById: auth.user.id } });
  touch("/admin", "/admin/tareas");
  redirect(`/admin/tareas?saved=${task.id}`);
}

export async function completeTaskAction(formData: FormData) {
  const auth = await requireAuth();
  const id = str(formData, "id");
  await prisma.task.updateMany({ where: { id, assigneeId: auth.user.id }, data: { status: "DONE" as never, completedAt: new Date() } });
  touch("/admin", "/admin/tareas");
  redirect("/admin/tareas?saved=done");
}

export async function deleteTaskAction(formData: FormData) {
  const auth = await requireAuth();
  const id = str(formData, "id");
  await prisma.task.deleteMany({ where: { id, assigneeId: auth.user.id } });
  touch("/admin", "/admin/tareas");
  redirect("/admin/tareas?saved=deleted");
}

export async function deleteStockCountAction(formData: FormData) {
  const auth = await requirePermission("inventory.edit");
  const id = str(formData, "id");
  await prisma.stockCount.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "inventory", action: "stock_count_deleted", entity: "stock_count", entityId: id });
  touch("/admin/inventario");
  redirect("/admin/inventario?saved=count");
}

// Sistema y geografía

export async function deleteErrorAction(formData: FormData) {
  const auth = await requirePermission("system.edit");
  const id = str(formData, "id");
  await prisma.errorLog.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "system", action: "error_deleted", entity: "error_log", entityId: id });
  touch("/admin/sistema");
  redirect("/admin/sistema?saved=error");
}

export async function deleteBackupAction(formData: FormData) {
  const auth = await requirePermission("system.edit");
  const id = str(formData, "id");
  await prisma.backup.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "system", action: "backup_deleted", entity: "backup", entityId: id });
  touch("/admin/sistema");
  redirect("/admin/sistema?saved=backup");
}

export async function saveMunicipalityAction(formData: FormData) {
  const auth = await requirePermission("settings.edit");
  const id = optional(formData, "id");
  const provinceId = str(formData, "provinceId");
  const name = str(formData, "name");
  if (!provinceId || !name) redirect("/admin/configuracion/geografia?error=invalid");
  const data = { provinceId, name, slug: slugify(name) };
  const municipality = id ? await prisma.municipality.update({ where: { id }, data }) : await prisma.municipality.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: id ? "municipality_updated" : "municipality_created", entity: "municipality", entityId: municipality.id, after: data });
  touch("/admin/configuracion/geografia");
  redirect("/admin/configuracion/geografia?saved=municipality");
}

export async function deleteMunicipalityAction(formData: FormData) {
  const auth = await requirePermission("settings.edit");
  const id = str(formData, "id");
  const [zones, addresses, orders, requests, events, portfolio] = await Promise.all([
    prisma.zone.count({ where: { municipalityId: id } }),
    prisma.customerAddress.count({ where: { municipalityId: id } }),
    prisma.order.count({ where: { municipalityId: id } }),
    prisma.eventRequest.count({ where: { municipalityId: id } }),
    prisma.event.count({ where: { municipalityId: id } }),
    prisma.portfolioItem.count({ where: { municipalityId: id } })
  ]);
  if (zones + addresses + orders + requests + events + portfolio > 0) redirect("/admin/configuracion/geografia?error=municipality-in-use");
  await prisma.municipality.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: "municipality_deleted", entity: "municipality", entityId: id });
  touch("/admin/configuracion/geografia");
  redirect("/admin/configuracion/geografia?saved=municipality");
}

export async function saveZoneAction(formData: FormData) {
  const auth = await requirePermission("settings.edit");
  const id = optional(formData, "id");
  const provinceId = str(formData, "provinceId");
  const name = str(formData, "name");
  if (!provinceId || !name) redirect("/admin/configuracion/geografia?error=invalid");
  const data = {
    provinceId,
    municipalityId: optional(formData, "municipalityId"),
    name,
    shippingFeeUsd: Math.max(0, num(formData, "shippingFee")),
    estimatedDays: Math.max(1, int(formData, "estimatedDays", 2)),
    minOrderUsd: Math.max(0, num(formData, "minOrder")),
    active: checked(formData, "active")
  };
  const zone = id ? await prisma.zone.update({ where: { id }, data }) : await prisma.zone.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: id ? "zone_updated" : "zone_created", entity: "zone", entityId: zone.id, after: { name, provinceId } });
  touch("/admin/configuracion/geografia");
  redirect("/admin/configuracion/geografia?saved=zone");
}

export async function deleteZoneAction(formData: FormData) {
  const auth = await requirePermission("settings.edit");
  const id = str(formData, "id");
  const routes = await prisma.deliveryRoute.count({ where: { zoneId: id } });
  if (routes > 0) redirect("/admin/configuracion/geografia?error=zone-in-use");
  await prisma.$transaction([prisma.productZone.deleteMany({ where: { zoneId: id } }), prisma.zone.delete({ where: { id } })]);
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: "zone_deleted", entity: "zone", entityId: id });
  touch("/admin/configuracion/geografia");
  redirect("/admin/configuracion/geografia?saved=zone");
}
