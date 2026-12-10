"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requirePermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import type { ActionState } from "@/app/admin/actions";
import { saveOrderNumbering, setNextNumber } from "@/lib/order-number";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { changeAppointmentStatus, getAgendaSettings, rescheduleAppointment, saveAgendaSettings } from "@/lib/agenda";
import { disconnectCalendar, setCalendarId } from "@/lib/google-calendar";
import { cubaToDate } from "@/lib/cuba-time";

const ADMIN_ROLES = new Set(["OWNER", "ADMIN"]);

const numberingSchema = z.object({
  prefix: z.string().trim().max(6, "Máximo 6 letras o números.").regex(/^[A-Za-z0-9]*$/, "Solo letras y números, sin espacios."),
  digits: z.coerce.number().int().min(3, "Mínimo 3 cifras.").max(8, "Máximo 8 cifras."),
  next: z.coerce.number().int().min(1, "El siguiente número debe ser 1 o mayor.")
});

export async function saveNumberingAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requirePermission("settings.edit");
  if (!ADMIN_ROLES.has(auth.roleKey)) return { error: "forbidden", message: "Solo administración puede cambiar la numeración." };
  const parsed = numberingSchema.safeParse({ prefix: formData.get("prefix") ?? "", digits: formData.get("digits"), next: formData.get("next") });
  if (!parsed.success) return { error: "invalid", message: parsed.error.issues[0]?.message ?? "Revisa los datos." };
  const numbering = await saveOrderNumbering({ prefix: parsed.data.prefix, digits: parsed.data.digits });
  const { target, minimum } = await setNextNumber(parsed.data.next);
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: "updated", entity: "orderNumbering", after: { ...numbering, next: target } });
  revalidatePath("/admin/configuracion");
  return {
    ok: true,
    message: target > parsed.data.next ? `Guardado. El siguiente número no puede ser menor que ${minimum}: queda en ${target}.` : "Guardado."
  };
}

// ---------------------------------------------------------------------------
// Citas, agenda, kits de alquiler y Google Calendar
// ---------------------------------------------------------------------------


const text = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const back = (tab: string, query: string) => redirect(`/admin/citas?tab=${tab}&${query}`);
const slugify = (value: string) => value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export async function appointmentStatusAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const id = text(formData, "id");
  const status = text(formData, "status");
  if (!id || !["CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"].includes(status)) back("citas", "error=invalid");
  await changeAppointmentStatus(id, status as "CONFIRMED", text(formData, "reason") || undefined);
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: `appointment_${status.toLowerCase()}`, entity: "appointment", entityId: id });
  revalidatePath("/admin/citas");
  back("citas", "saved=1");
}

export async function appointmentRescheduleAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const id = text(formData, "id");
  const date = text(formData, "date");
  const time = text(formData, "time") || undefined;
  if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(date)) back("citas", "error=invalid");
  const result = await rescheduleAppointment(id, date, time);
  if (!result.ok) back("citas", "error=taken");
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: "appointment_rescheduled", entity: "appointment", entityId: id, after: { date, time } });
  revalidatePath("/admin/citas");
  back("citas", "saved=1");
}

export async function appointmentNotesAction(formData: FormData) {
  await requirePermission("events.edit");
  const id = text(formData, "id");
  await prisma.appointment.update({ where: { id }, data: { internalNotes: text(formData, "internalNotes").slice(0, 1000) || null } });
  revalidatePath("/admin/citas");
  back("citas", "saved=1");
}

const typeSchema = z.object({
  id: z.string().optional(),
  nameEs: z.string().trim().min(2).max(80),
  nameEn: z.string().trim().max(80).optional(),
  descriptionEs: z.string().trim().max(400).optional(),
  mode: z.enum(["slot", "day"]),
  durationMin: z.coerce.number().int().min(15).max(600),
  bufferMin: z.coerce.number().int().min(0).max(240),
  capacityPerDay: z.coerce.number().int().min(1).max(50),
  position: z.coerce.number().int().min(0).max(99)
});

export async function saveAppointmentTypeAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const parsed = typeSchema.safeParse({
    id: text(formData, "id") || undefined,
    nameEs: text(formData, "nameEs"),
    nameEn: text(formData, "nameEn") || undefined,
    descriptionEs: text(formData, "descriptionEs") || undefined,
    mode: text(formData, "mode"),
    durationMin: formData.get("durationMin") || 60,
    bufferMin: formData.get("bufferMin") || 0,
    capacityPerDay: formData.get("capacityPerDay") || 1,
    position: formData.get("position") || 0
  });
  if (!parsed.success) back("tipos", "error=invalid");
  const { id, ...data } = parsed.data!;
  const values = { ...data, nameEn: data.nameEn ?? null, descriptionEs: data.descriptionEs ?? null, autoConfirm: formData.get("autoConfirm") === "on", active: formData.get("active") === "on" };
  if (id) await prisma.appointmentType.update({ where: { id }, data: values });
  else await prisma.appointmentType.create({ data: { ...values, slug: `${slugify(data.nameEs)}-${Date.now().toString(36).slice(-4)}` } });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: id ? "appointment_type_updated" : "appointment_type_created", entity: "appointmentType", entityId: id, after: values });
  revalidatePath("/admin/citas");
  back("tipos", "saved=1");
}

const kitSchema = z.object({
  id: z.string().optional(),
  nameEs: z.string().trim().min(2).max(80),
  nameEn: z.string().trim().max(80).optional(),
  descriptionEs: z.string().trim().max(500).optional(),
  includesEs: z.string().trim().max(800).optional(),
  imageUrl: z.string().trim().max(500).optional(),
  priceUsd: z.coerce.number().min(0).max(10000),
  depositUsd: z.coerce.number().min(0).max(10000),
  quantity: z.coerce.number().int().min(1).max(50),
  position: z.coerce.number().int().min(0).max(99)
});

export async function saveRentalKitAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const parsed = kitSchema.safeParse({
    id: text(formData, "id") || undefined,
    nameEs: text(formData, "nameEs"),
    nameEn: text(formData, "nameEn") || undefined,
    descriptionEs: text(formData, "descriptionEs") || undefined,
    includesEs: text(formData, "includesEs") || undefined,
    imageUrl: text(formData, "imageUrl") || undefined,
    priceUsd: formData.get("priceUsd") || 0,
    depositUsd: formData.get("depositUsd") || 0,
    quantity: formData.get("quantity") || 1,
    position: formData.get("position") || 0
  });
  if (!parsed.success) back("alquiler", "error=invalid");
  const { id, ...data } = parsed.data!;
  const active = formData.get("active") === "on";
  if (active && data.priceUsd <= 0) back("alquiler", "error=price");
  const values = { ...data, nameEn: data.nameEn ?? null, descriptionEs: data.descriptionEs ?? null, includesEs: data.includesEs ?? null, imageUrl: data.imageUrl ?? null, active };
  if (id) await prisma.rentalKit.update({ where: { id }, data: values });
  else await prisma.rentalKit.create({ data: { ...values, slug: `${slugify(data.nameEs)}-${Date.now().toString(36).slice(-4)}` } });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: id ? "rental_kit_updated" : "rental_kit_created", entity: "rentalKit", entityId: id, after: values });
  revalidatePath("/admin/citas");
  back("alquiler", "saved=1");
}

const HM = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function saveAgendaAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const current = await getAgendaSettings();
  const week = current.week.map((day, index) => {
    const start = text(formData, `start-${index}`) || day.start;
    const end = text(formData, `end-${index}`) || day.end;
    return { open: formData.get(`open-${index}`) === "on", start: HM.test(start) ? start : day.start, end: HM.test(end) ? end : day.end };
  });
  if (week.some((day) => day.open && day.start >= day.end)) back("horario", "error=hours");
  const num = (key: string, fallback: number) => Number.isFinite(Number(formData.get(key))) && formData.get(key) !== "" ? Math.max(0, Math.trunc(Number(formData.get(key)))) : fallback;
  const settings = {
    week,
    minNoticeHours: num("minNoticeHours", current.minNoticeHours),
    maxDaysAhead: Math.max(7, num("maxDaysAhead", current.maxDaysAhead)),
    cancelHours: num("cancelHours", current.cancelHours),
    reminderHours: Math.max(1, num("reminderHours", current.reminderHours)),
    address: text(formData, "address").slice(0, 200)
  };
  await saveAgendaSettings(settings);
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: "agenda_updated", entity: "agenda", after: settings });
  revalidatePath("/admin/citas");
  back("horario", "saved=1");
}

export async function addBlockedDateAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const date = text(formData, "date");
  const reason = text(formData, "reason").slice(0, 120) || "Cerrado";
  const type = ["general", "agenda", "delivery"].includes(text(formData, "type")) ? text(formData, "type") : "general";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) back("horario", "error=invalid");
  const at = cubaToDate(date, "12:00");
  await prisma.blockedDate.upsert({ where: { date: at }, update: { reason, type }, create: { date: at, reason, type } });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: "blocked_date_added", entity: "blockedDate", after: { date, reason, type } });
  revalidatePath("/admin/citas");
  back("horario", "saved=1");
}

export async function removeBlockedDateAction(formData: FormData) {
  await requirePermission("events.edit");
  const id = text(formData, "id");
  if (id) await prisma.blockedDate.delete({ where: { id } }).catch(() => undefined);
  revalidatePath("/admin/citas");
  back("horario", "saved=1");
}

export async function disconnectCalendarAction() {
  const auth = await requirePermission("settings.edit");
  await disconnectCalendar();
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: "google_calendar_disconnected", entity: "googleCalendar" });
  revalidatePath("/admin/citas");
  back("google", "saved=1");
}

export async function saveCalendarIdAction(formData: FormData) {
  await requirePermission("settings.edit");
  await setCalendarId(text(formData, "calendarId").slice(0, 200));
  revalidatePath("/admin/citas");
  back("google", "saved=1");
}

// ---------------------------------------------------------------------------
// «Regala desde fuera»: foto de la entrega para quien compró (idea 1 del prompt).
// ---------------------------------------------------------------------------

export async function saveDeliveryPhotoAction(formData: FormData) {
  const auth = await requirePermission("orders.edit");
  const orderId = text(formData, "orderId");
  const url = text(formData, "deliveryPhotoUrl");
  const notify = formData.get("notify") === "on";
  const back = `/admin/pedidos/${orderId}`;
  if (!orderId) redirect("/admin/pedidos");
  if (url && !/^(https:\/\/|\/)[^\s<>"]+$/.test(url)) redirect(`${back}?foto=error`);
  const order = await prisma.order.update({ where: { id: orderId }, data: { deliveryPhotoUrl: url || null, deliveryPhotoAt: url ? new Date() : null } });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "orders", action: url ? "delivery_photo_saved" : "delivery_photo_removed", entity: "order", entityId: orderId });
  if (url && notify && order.buyerEmail) {
    const { brandEmail } = await import("@/lib/email-template");
    const { sendEmail } = await import("@/lib/email");
    const { site } = await import("@/lib/site");
    const photo = url.startsWith("/") ? `${site.url}${url}` : url;
    const tracking = order.accessToken ? `${site.url}/es/pedido/${order.accessToken}` : `${site.url}/es/cuenta`;
    const content = brandEmail({
      locale: "es",
      title: "Tu regalo ya fue entregado",
      intro: `${order.recipientName ? `${order.recipientName} ya recibió` : "Ya entregamos"} tu pedido ${order.code}. Te dejamos la foto de la entrega.`,
      action: { label: "Ver la foto", href: photo },
      secondaryAction: { label: "Ver mi pedido", href: tracking },
      note: "Gracias por regalar con Yahi@rte."
    });
    await sendEmail({ to: order.buyerEmail, subject: `Entregado: ${order.code} · Yahi@rte`, html: content.html, text: content.text }).catch((error) => console.error("[pedidos] foto de entrega", error));
  }
  revalidatePath(back);
  redirect(`${back}?foto=ok`);
}

// ---------------------------------------------------------------------------
// «Aparta tu fecha» en plazos (idea 3): seña + plazos iguales hasta unos días antes del evento.
// ---------------------------------------------------------------------------

const round2 = (value: number) => Math.round(value * 100) / 100;

export async function savePaymentPlanAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const requestId = text(formData, "requestId");
  const back = `/admin/eventos/${requestId}`;
  const total = Number(formData.get("total"));
  const depositPct = Number(formData.get("depositPct") || 30);
  const installments = Math.trunc(Number(formData.get("installments") || 2));
  const finalDays = Math.trunc(Number(formData.get("finalDays") || 7));
  if (!requestId || !(total > 0) || total > 100000 || !(depositPct >= 0 && depositPct <= 100) || !(installments >= 0 && installments <= 6) || !(finalDays >= 0 && finalDays <= 60)) redirect(`${back}?plan=invalid`);
  const request = await prisma.eventRequest.findUnique({ where: { id: requestId }, include: { events: { include: { payments: true } } } });
  if (!request) redirect("/admin/eventos");

  const deposit = round2((total * depositPct) / 100);
  const rest = round2(total - deposit);
  const now = new Date();
  const lastDue = new Date(request!.eventDate.getTime() - finalDays * 86_400_000);
  if (installments > 0 && lastDue <= now) redirect(`${back}?plan=late`);

  const existing = request!.events[0];
  const paid = existing?.payments.filter((payment) => payment.status === "paid") ?? [];
  if (paid.length > 0) redirect(`${back}?plan=paid`);

  const event = existing
    ? await prisma.event.update({ where: { id: existing.id }, data: { totalUsd: total, depositUsd: deposit, balanceUsd: total } })
    : await prisma.event.create({ data: { requestId, customerId: request!.customerId, date: request!.eventDate, startTime: request!.startTime, venue: request!.place, municipalityId: request!.municipalityId, guests: request!.guests, status: "planned", totalUsd: total, depositUsd: deposit, balanceUsd: total } });

  await prisma.eventPayment.deleteMany({ where: { eventId: event.id, status: { not: "paid" } } });
  const rows: { type: string; amountUsd: number; dueDate: Date }[] = [];
  if (deposit > 0 || installments === 0) rows.push({ type: "deposit", amountUsd: installments === 0 ? total : deposit, dueDate: now });
  if (installments > 0 && rest > 0) {
    const each = round2(rest / installments);
    const span = lastDue.getTime() - now.getTime();
    for (let index = 1; index <= installments; index += 1) {
      const amount = index === installments ? round2(rest - each * (installments - 1)) : each;
      rows.push({ type: `installment-${index}`, amountUsd: amount, dueDate: new Date(now.getTime() + (span * index) / installments) });
    }
  }
  await prisma.eventPayment.createMany({ data: rows.map((row) => ({ ...row, eventId: event.id })) });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: "payment_plan_saved", entity: "eventRequest", entityId: requestId, after: { total, deposit, installments } });

  if (formData.get("notify") === "on" && request!.email) {
    const { brandEmail } = await import("@/lib/email-template");
    const { sendEmail } = await import("@/lib/email");
    const { formatPrice } = await import("@/lib/utils");
    const { formatCubaDate } = await import("@/lib/cuba-time");
    const lines = rows.map((row) => `${row.type === "deposit" ? (installments === 0 ? "Pago único" : "Seña para apartar la fecha") : `Plazo ${row.type.split("-")[1]}`}: ${formatPrice(row.amountUsd)} · antes del ${formatCubaDate(row.dueDate, "es")}`).join("\n");
    const content = brandEmail({
      locale: "es",
      title: "Tu plan de pagos",
      intro: `Hola ${request!.contactName}, este es el plan para tu evento del ${formatCubaDate(request!.eventDate, "es")}. Con la seña tu fecha queda apartada.`,
      code: request!.code,
      note: `${lines}\n\nTotal: ${formatPrice(total)}\nResponde a este correo o escríbenos por WhatsApp para pagar cada plazo.`
    });
    await sendEmail({ to: request!.email, subject: `Plan de pagos ${request!.code} · Yahi@rte`, html: content.html, text: content.text }).catch((error) => console.error("[eventos] plan de pagos", error));
  }
  revalidatePath(back);
  redirect(`${back}?plan=ok`);
}

export async function markEventPaymentAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const id = text(formData, "id");
  const requestId = text(formData, "requestId");
  const paid = formData.get("paid") === "1";
  const payment = await prisma.eventPayment.update({ where: { id }, data: paid ? { status: "paid", paidAt: new Date() } : { status: "pending", paidAt: null } });
  const all = await prisma.eventPayment.findMany({ where: { eventId: payment.eventId } });
  const event = await prisma.event.findUnique({ where: { id: payment.eventId } });
  if (event) {
    const done = all.filter((row) => row.status === "paid").reduce((sum, row) => sum + Number(row.amountUsd), 0);
    await prisma.event.update({ where: { id: event.id }, data: { balanceUsd: round2(Math.max(0, Number(event.totalUsd) - done)) } });
    if (paid && payment.type === "deposit") await prisma.eventRequest.updateMany({ where: { id: requestId, status: { in: ["NEW", "CONTACTED", "QUOTE_SENT"] } }, data: { status: "DEPOSIT_RECEIVED" } });
  }
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: paid ? "event_payment_paid" : "event_payment_unpaid", entity: "eventPayment", entityId: id });
  revalidatePath(`/admin/eventos/${requestId}`);
  redirect(`/admin/eventos/${requestId}?plan=ok`);
}
