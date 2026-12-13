import "server-only";
import { randomBytes } from "node:crypto";
import type { Appointment, AppointmentType, RentalKit } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { addDaysYmd, cubaHm, cubaToDate, cubaYmd, formatCubaDate, fromMinutes, toMinutes, weekday } from "@/lib/cuba-time";
import { busyIntervals, calendarConnected, cancelCalendarEvent, createCalendarEvent, updateCalendarEvent, type CalendarEventInput } from "@/lib/google-calendar";
import { sendEmail } from "@/lib/email";
import { brandEmail } from "@/lib/email-template";
import { getBusiness } from "@/lib/business";
import { site } from "@/lib/site";
import { formatPrice } from "@/lib/utils";
import { todayCuba } from "@/lib/validation";
import { notifyStaff } from "@/lib/staff-notify";

// Reserva de citas (Pedro, dic 2026): por horas o por día completo, con disponibilidad según
// el horario del negocio, los días bloqueados, las citas ya tomadas y lo ocupado en su Google Calendar.

// Las reservas y los cambios de fecha pasan de uno en uno: así dos clientes que pulsan a la vez
// no pueden quedarse con el mismo hueco (el segundo vuelve a comprobar y ve el hueco ya tomado).
let agendaQueue: Promise<unknown> = Promise.resolve();
function withAgendaLock<T>(task: () => Promise<T>): Promise<T> {
  const run = agendaQueue.then(task, task);
  agendaQueue = run.catch(() => undefined);
  return run;
}

/** Días con un evento confirmado en el panel: el equipo está montando y no se ofrecen citas. */
async function eventDays(from: Date, to: Date) {
  try {
    const rows = await prisma.event.findMany({ where: { date: { gte: new Date(from.getTime() - 86_400_000), lt: new Date(to.getTime() + 86_400_000) }, status: { notIn: ["cancelled", "canceled", "lost", "CANCELLED"] } }, select: { date: true } });
    return new Set(rows.map((row) => cubaYmd(row.date)));
  } catch {
    return new Set<string>();
  }
}

export type DayHours = { open: boolean; start: string; end: string };
export type AgendaSettings = { week: DayHours[]; minNoticeHours: number; maxDaysAhead: number; cancelHours: number; reminderHours: number; address: string };

const KEY = "agenda";
const DEFAULT_WEEK: DayHours[] = [
  { open: false, start: "09:00", end: "13:00" },
  ...Array.from({ length: 6 }, () => ({ open: true, start: "09:00", end: "18:00" }))
];
export const DEFAULT_AGENDA: AgendaSettings = { week: DEFAULT_WEEK, minNoticeHours: 24, maxDaysAhead: 90, cancelHours: 24, reminderHours: 24, address: "" };

export async function getAgendaSettings(): Promise<AgendaSettings> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: KEY } });
    const value = (row?.value ?? {}) as Partial<AgendaSettings>;
    const week = Array.isArray(value.week) && value.week.length === 7
      ? value.week.map((day, index) => ({ open: Boolean(day?.open), start: /^\d{2}:\d{2}$/.test(day?.start ?? "") ? day.start : DEFAULT_WEEK[index].start, end: /^\d{2}:\d{2}$/.test(day?.end ?? "") ? day.end : DEFAULT_WEEK[index].end }))
      : DEFAULT_WEEK;
    const num = (input: unknown, fallback: number, min: number, max: number) => Number.isFinite(Number(input)) ? Math.min(max, Math.max(min, Math.trunc(Number(input)))) : fallback;
    return {
      week,
      minNoticeHours: num(value.minNoticeHours, 24, 0, 24 * 14),
      maxDaysAhead: num(value.maxDaysAhead, 90, 7, 365),
      cancelHours: num(value.cancelHours, 24, 0, 24 * 14),
      reminderHours: num(value.reminderHours, 24, 1, 72),
      address: typeof value.address === "string" ? value.address : ""
    };
  } catch {
    return DEFAULT_AGENDA;
  }
}

export async function saveAgendaSettings(settings: AgendaSettings) {
  const json = JSON.parse(JSON.stringify(settings));
  await prisma.setting.upsert({ where: { key: KEY }, update: { value: json }, create: { key: KEY, value: json } });
}

export type DayStatus = "free" | "few" | "full" | "closed" | "blocked" | "past";
export type DayAvailability = { date: string; status: DayStatus; left: number };

const ACTIVE = ["PENDING", "CONFIRMED", "RESCHEDULED"] as const;

type TypeWithKits = AppointmentType;

/** Huecos libres de un día para un tipo de cita por horas. */
function slotsForDay(type: TypeWithKits, hours: DayHours, taken: { start: Date; end: Date }[], ymd: string, earliest: Date) {
  if (!hours.open) return [];
  const startMin = toMinutes(hours.start);
  const endMin = toMinutes(hours.end);
  const step = Math.max(15, type.durationMin + type.bufferMin);
  const out: string[] = [];
  for (let minute = startMin; minute + type.durationMin <= endMin; minute += step) {
    const start = cubaToDate(ymd, fromMinutes(minute));
    const end = new Date(start.getTime() + type.durationMin * 60_000);
    if (start < earliest) continue;
    const clash = taken.some((busy) => start < new Date(busy.end.getTime() + type.bufferMin * 60_000) && end > new Date(busy.start.getTime() - type.bufferMin * 60_000));
    if (!clash) out.push(fromMinutes(minute));
  }
  return out;
}

/** Disponibilidad de un rango de días para un tipo de cita (y un kit de alquiler, si lo hay). */
export async function availability(typeId: string, from: string, days: number, kitId?: string) {
  const [type, settings, kit] = await Promise.all([
    prisma.appointmentType.findFirst({ where: { id: typeId, active: true } }),
    getAgendaSettings(),
    kitId ? prisma.rentalKit.findFirst({ where: { id: kitId, active: true } }) : Promise.resolve(null)
  ]);
  if (!type) return null;
  const today = todayCuba();
  const last = addDaysYmd(today, settings.maxDaysAhead);
  const to = addDaysYmd(from, days);
  const rangeStart = cubaToDate(from);
  const rangeEnd = cubaToDate(to);
  const earliest = new Date(Date.now() + settings.minNoticeHours * 3_600_000);

  const [blocked, appointments, busy, events] = await Promise.all([
    prisma.blockedDate.findMany({ where: { date: { gte: new Date(rangeStart.getTime() - 86_400_000), lt: new Date(rangeEnd.getTime() + 86_400_000) } } }),
    prisma.appointment.findMany({ where: { status: { in: [...ACTIVE] }, startAt: { lt: rangeEnd }, endAt: { gt: rangeStart } }, select: { typeId: true, kitId: true, startAt: true, endAt: true, allDay: true } }),
    (await calendarConnected()) ? busyIntervals(rangeStart, rangeEnd) : Promise.resolve([]),
    kit ? Promise.resolve(new Set<string>()) : eventDays(rangeStart, rangeEnd)
  ]);
  const blockedSet = new Set(blocked.filter((row) => ["general", "agenda", "events"].includes(row.type)).map((row) => cubaYmd(row.date)));

  const result: (DayAvailability & { slots?: string[] })[] = [];
  for (let ymd = from; ymd < to; ymd = addDaysYmd(ymd, 1)) {
    const hours = settings.week[weekday(ymd)];
    const dayStart = cubaToDate(ymd);
    const dayEnd = cubaToDate(addDaysYmd(ymd, 1));
    if (ymd < today || ymd > last || dayEnd <= earliest) { result.push({ date: ymd, status: "past", left: 0 }); continue; }
    if (blockedSet.has(ymd) || events.has(ymd)) { result.push({ date: ymd, status: "blocked", left: 0 }); continue; }
    if (!hours.open) { result.push({ date: ymd, status: "closed", left: 0 }); continue; }

    const sameDay = appointments.filter((item) => item.startAt < dayEnd && item.endAt > dayStart);
    if (type.mode === "day") {
      const capacity = kit ? kit.quantity : type.capacityPerDay;
      const used = kit ? sameDay.filter((item) => item.kitId === kit.id).length : sameDay.filter((item) => item.typeId === type.id).length;
      // Un día completo de evento no se ofrece si el negocio ya tiene todo el día ocupado en su calendario.
      const fullBusy = busy.some((item) => item.start <= cubaToDate(ymd, hours.start) && item.end >= cubaToDate(ymd, hours.end));
      const left = fullBusy && !kit ? 0 : Math.max(0, capacity - used);
      result.push({ date: ymd, status: left === 0 ? "full" : left === 1 && capacity > 1 ? "few" : "free", left });
      continue;
    }
    const taken = [
      ...sameDay.filter((item) => !item.allDay || item.typeId === type.id).map((item) => ({ start: item.startAt, end: item.endAt })),
      ...busy.filter((item) => item.start < dayEnd && item.end > dayStart)
    ];
    const slots = slotsForDay(type, hours, taken, ymd, earliest);
    // Si no quedan horas solo por la antelación mínima, el día cuenta como no disponible (no «completo»).
    if (slots.length === 0 && dayStart < earliest) { result.push({ date: ymd, status: "past", left: 0, slots: [] }); continue; }
    const dayCount = sameDay.filter((item) => item.typeId === type.id).length;
    const left = Math.min(slots.length, Math.max(0, type.capacityPerDay - dayCount));
    result.push({ date: ymd, status: left === 0 ? "full" : left <= 2 ? "few" : "free", left, slots: left > 0 ? slots : [] });
  }
  return { type, kit, days: result };
}

export const newToken = () => randomBytes(24).toString("base64url");

export async function nextAppointmentCode() {
  const year = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana", year: "numeric" }).format(new Date());
  const count = await prisma.appointment.count({ where: { code: { startsWith: `CITA-${year}-` } } });
  return `CITA-${year}-${String(count + 1).padStart(4, "0")}`;
}

type Full = Appointment & { type: AppointmentType; kit: RentalKit | null };

function eventInput(appointment: Full, address: string): CalendarEventInput {
  const lastDay = addDaysYmd(cubaYmd(appointment.startAt), appointment.days);
  return {
    summary: `${appointment.kit ? `Alquiler: ${appointment.kit.nameEs}` : appointment.type.nameEs} · ${appointment.name}`,
    description: [
      `Cita ${appointment.code} reservada en la web de Yahi@rte.`,
      `Cliente: ${appointment.name}`,
      `Correo: ${appointment.email}`,
      `Teléfono: ${appointment.phone}`,
      appointment.notes ? `Notas: ${appointment.notes}` : "",
      appointment.kit ? `Depósito de garantía: ${formatPrice(Number(appointment.kit.depositUsd))}` : "",
      `Gestionar: ${site.url}/admin/citas`
    ].filter(Boolean).join("\n"),
    location: address,
    allDay: appointment.allDay,
    startDate: cubaYmd(appointment.startAt),
    endDate: lastDay,
    start: appointment.startAt,
    end: appointment.endAt,
    attendeeEmail: appointment.email,
    attendeeName: appointment.name,
    tentative: appointment.status === "PENDING"
  };
}

/** Archivo .ics para que el cliente lo añada a su calendario (sirve también sin Google). */
export function icsFor(appointment: Full, address: string, method: "REQUEST" | "CANCEL" = "REQUEST") {
  const stamp = (date: Date) => date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const day = (ymd: string) => ymd.replace(/-/g, "");
  const esc = (text: string) => text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const input = eventInput(appointment, address);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Yahi@rte//Citas//ES", `METHOD:${method}`, "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${appointment.id}@yahiarte`,
    `DTSTAMP:${stamp(new Date())}`,
    appointment.allDay ? `DTSTART;VALUE=DATE:${day(input.startDate)}` : `DTSTART:${stamp(appointment.startAt)}`,
    appointment.allDay ? `DTEND;VALUE=DATE:${day(input.endDate)}` : `DTEND:${stamp(appointment.endAt)}`,
    `SUMMARY:${esc(`${appointment.kit ? appointment.kit.nameEs : appointment.type.nameEs} · Yahi@rte`)}`,
    `DESCRIPTION:${esc(`Cita ${appointment.code}. Cambiar o cancelar: ${site.url}/es/cita/${appointment.token}`)}`,
    `LOCATION:${esc(address)}`,
    `STATUS:${method === "CANCEL" ? "CANCELLED" : "CONFIRMED"}`,
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");
}

async function syncGoogle(appointment: Full, action: "create" | "update" | "cancel", address: string) {
  if (!(await calendarConnected())) return;
  try {
    if (action === "cancel") {
      if (appointment.googleEventId) await cancelCalendarEvent(appointment.googleEventId);
    } else if (appointment.googleEventId) {
      await updateCalendarEvent(appointment.googleEventId, eventInput(appointment, address));
    } else {
      const id = await createCalendarEvent(eventInput(appointment, address));
      if (id) await prisma.appointment.update({ where: { id: appointment.id }, data: { googleEventId: id, googleSyncError: null } });
      return;
    }
    if (appointment.googleSyncError) await prisma.appointment.update({ where: { id: appointment.id }, data: { googleSyncError: null } });
  } catch (error) {
    // La cita se guarda igual; el cron vuelve a intentarlo.
    await prisma.appointment.update({ where: { id: appointment.id }, data: { googleSyncError: error instanceof Error ? error.message.slice(0, 500) : "error" } }).catch(() => undefined);
  }
}

export function whenText(appointment: Pick<Appointment, "allDay" | "startAt" | "days">, locale: "es" | "en") {
  if (appointment.allDay) {
    const first = formatCubaDate(appointment.startAt, locale);
    return appointment.days > 1 ? `${first} (${appointment.days} ${locale === "es" ? "días" : "days"})` : `${first} (${locale === "es" ? "día completo" : "all day"})`;
  }
  return `${formatCubaDate(appointment.startAt, locale)} · ${cubaHm(appointment.startAt)}`;
}

type Notice = "created" | "confirmed" | "rescheduled" | "cancelled" | "reminder";

async function notify(appointment: Full, notice: Notice, locale: "es" | "en" = "es") {
  const business = await getBusiness();
  const settings = await getAgendaSettings();
  const address = settings.address || business.address;
  const what = appointment.kit ? (locale === "es" ? `Alquiler: ${appointment.kit.nameEs}` : `Rental: ${appointment.kit.nameEn || appointment.kit.nameEs}`) : (locale === "en" && appointment.type.nameEn ? appointment.type.nameEn : appointment.type.nameEs);
  const when = whenText(appointment, locale);
  const manage = `${site.url}/${locale}/cita/${appointment.token}`;
  const titles: Record<Notice, [string, string]> = {
    created: [appointment.status === "CONFIRMED" ? "Tu cita está confirmada" : "Recibimos tu reserva", appointment.status === "CONFIRMED" ? "Your appointment is confirmed" : "We received your booking"],
    confirmed: ["Tu cita está confirmada", "Your appointment is confirmed"],
    rescheduled: ["Cambiamos la fecha de tu cita", "Your appointment was rescheduled"],
    cancelled: ["Tu cita se canceló", "Your appointment was cancelled"],
    reminder: ["Te esperamos pronto", "See you soon"]
  };
  const intros: Record<Notice, [string, string]> = {
    created: [appointment.status === "CONFIRMED" ? `Tu cita ${appointment.code} quedó reservada.` : `Tu solicitud ${appointment.code} quedó registrada. Te confirmaremos en menos de 24 horas laborables.`, appointment.status === "CONFIRMED" ? `Your appointment ${appointment.code} is booked.` : `Your request ${appointment.code} is registered. We will confirm within 24 business hours.`],
    confirmed: [`Confirmamos tu cita ${appointment.code}.`, `We confirmed appointment ${appointment.code}.`],
    rescheduled: [`La cita ${appointment.code} tiene nueva fecha.`, `Appointment ${appointment.code} has a new date.`],
    cancelled: [`La cita ${appointment.code} quedó cancelada.${appointment.cancelReason ? ` Motivo: ${appointment.cancelReason}` : ""}`, `Appointment ${appointment.code} was cancelled.`],
    reminder: [`Te recordamos tu cita ${appointment.code}.`, `A reminder of appointment ${appointment.code}.`]
  };
  const idx = locale === "es" ? 0 : 1;
  const deposit = appointment.kit && Number(appointment.kit.depositUsd) > 0
    ? (locale === "es" ? `\nDepósito de garantía: ${formatPrice(Number(appointment.kit.depositUsd))} (se devuelve al entregar el kit en buen estado).` : `\nSecurity deposit: ${formatPrice(Number(appointment.kit.depositUsd))} (refunded when the kit is returned in good condition).`)
    : "";
  const content = brandEmail({
    locale,
    title: titles[notice][idx],
    intro: intros[notice][idx],
    action: notice === "cancelled" ? undefined : { label: locale === "es" ? "Ver, cambiar o cancelar" : "View, change or cancel", href: manage },
    note: `${what}\n${when}\n${address}${deposit}`
  });
  const ics = notice === "reminder" ? undefined : [{ filename: "cita-yahiarte.ics", content: icsFor(appointment, address, notice === "cancelled" ? "CANCEL" : "REQUEST"), contentType: "text/calendar; charset=utf-8" }];
  await sendEmail({ to: appointment.email, subject: `${titles[notice][idx]} · ${appointment.code}`, html: content.html, text: content.text, attachments: ics }).catch((error) => console.error("[agenda] correo al cliente", error));

  if (notice !== "reminder") {
    const verbs: Record<Notice, string> = { created: "Nueva cita", confirmed: "Cita confirmada", rescheduled: "Cita reprogramada", cancelled: "Cita cancelada", reminder: "" };
    const aviso = brandEmail({
      locale: "es",
      title: `${verbs[notice]} ${appointment.code}`,
      intro: `${appointment.name} · ${appointment.email} · ${appointment.phone}`,
      action: { label: "Abrir en el panel", href: `${site.url}/admin/citas` },
      note: `${appointment.kit ? `Alquiler: ${appointment.kit.nameEs}` : appointment.type.nameEs}\n${whenText(appointment, "es")}${appointment.notes ? `\nNotas: ${appointment.notes}` : ""}`
    });
    await sendEmail({ to: business.email, subject: `${verbs[notice]} ${appointment.code} · ${whenText(appointment, "es")}`, html: aviso.html, text: aviso.text, replyTo: appointment.email }).catch((error) => console.error("[agenda] correo al negocio", error));
    await notifyStaff({ title: `${verbs[notice]} ${appointment.code}`, body: `${appointment.name} · ${whenText(appointment, "es")}`, href: "/admin/citas", type: "appointment", roles: ["EVENTS"] });
  }
}

export function bookAppointment(input: BookInput) {
  return withAgendaLock(() => bookAppointmentNow(input));
}

type BookInput = { typeId: string; kitId?: string; date: string; time?: string; days?: number; name: string; email: string; phone: string; idCard?: string; depositPercent?: number; notes?: string; customerId?: string | null; locale: "es" | "en" };

async function bookAppointmentNow(input: BookInput) {
  const days = Math.min(7, Math.max(1, input.days ?? 1));
  const check = await availability(input.typeId, input.date, days, input.kitId);
  if (!check) return { ok: false as const, error: "type" };
  const { type, kit } = check;
  if (input.kitId && !kit) return { ok: false as const, error: "kit" };
  if (type.mode === "day" || kit) {
    if (check.days.some((day) => day.left <= 0)) return { ok: false as const, error: "taken" };
  } else {
    const day = check.days[0];
    if (!input.time || !day?.slots?.includes(input.time)) return { ok: false as const, error: "taken" };
  }
  const allDay = type.mode === "day" || Boolean(kit);
  const settings = await getAgendaSettings();
  const hours = settings.week[weekday(input.date)];
  const startAt = allDay ? cubaToDate(input.date, hours.start) : cubaToDate(input.date, input.time!);
  const endAt = allDay ? cubaToDate(addDaysYmd(input.date, days - 1), settings.week[weekday(addDaysYmd(input.date, days - 1))].end) : new Date(startAt.getTime() + type.durationMin * 60_000);

  const appointment = await prisma.appointment.create({
    data: {
      code: await nextAppointmentCode(),
      typeId: type.id,
      kitId: kit?.id ?? null,
      customerId: input.customerId ?? null,
      day: cubaToDate(input.date),
      startAt,
      endAt,
      allDay,
      days: allDay ? days : 1,
      name: input.name,
      email: input.email.toLowerCase(),
      phone: input.phone,
      idCard: input.idCard || null,
      depositPercent: input.depositPercent ?? 0,
      notes: input.notes || null,
      status: type.autoConfirm ? "CONFIRMED" : "PENDING",
      token: newToken()
    },
    include: { type: true, kit: true }
  });
  const business = await getBusiness();
  await syncGoogle(appointment, "create", settings.address || business.address);
  await notify(appointment, "created", input.locale);
  return { ok: true as const, appointment };
}

export async function changeAppointmentStatus(id: string, status: "CONFIRMED" | "CANCELLED" | "COMPLETED" | "NO_SHOW", reason?: string) {
  const appointment = await prisma.appointment.update({
    where: { id },
    data: { status, ...(status === "CANCELLED" ? { cancelledAt: new Date(), cancelReason: reason || null } : {}) },
    include: { type: true, kit: true }
  });
  const settings = await getAgendaSettings();
  const business = await getBusiness();
  const address = settings.address || business.address;
  if (status === "CANCELLED") {
    await syncGoogle(appointment, "cancel", address);
    await notify(appointment, "cancelled");
  } else if (status === "CONFIRMED") {
    await syncGoogle(appointment, "update", address);
    await notify(appointment, "confirmed");
  }
  return appointment;
}

export function rescheduleAppointment(id: string, date: string, time?: string) {
  return withAgendaLock(() => rescheduleAppointmentNow(id, date, time));
}

async function rescheduleAppointmentNow(id: string, date: string, time?: string) {
  const current = await prisma.appointment.findUnique({ where: { id }, include: { type: true, kit: true } });
  if (!current) return { ok: false as const, error: "not_found" };
  // Se libera temporalmente su propio hueco para comprobar la nueva fecha.
  await prisma.appointment.update({ where: { id }, data: { status: "CANCELLED" } });
  const check = await availability(current.typeId, date, current.days, current.kitId ?? undefined);
  const free = check && (current.allDay ? check.days.every((day) => day.left > 0) : Boolean(time && check.days[0]?.slots?.includes(time)));
  if (!free) {
    await prisma.appointment.update({ where: { id }, data: { status: current.status } });
    return { ok: false as const, error: "taken" };
  }
  const settings = await getAgendaSettings();
  const hours = settings.week[weekday(date)];
  const startAt = current.allDay ? cubaToDate(date, hours.start) : cubaToDate(date, time!);
  const lastDay = addDaysYmd(date, current.days - 1);
  const endAt = current.allDay ? cubaToDate(lastDay, settings.week[weekday(lastDay)].end) : new Date(startAt.getTime() + current.type.durationMin * 60_000);
  const appointment = await prisma.appointment.update({
    where: { id },
    data: { day: cubaToDate(date), startAt, endAt, status: "RESCHEDULED", reminderSentAt: null },
    include: { type: true, kit: true }
  });
  const business = await getBusiness();
  await syncGoogle(appointment, "update", settings.address || business.address);
  await notify(appointment, "rescheduled");
  return { ok: true as const, appointment };
}

export function canCustomerChange(appointment: Pick<Appointment, "startAt" | "status">, settings: AgendaSettings) {
  if (!["PENDING", "CONFIRMED", "RESCHEDULED"].includes(appointment.status)) return false;
  return appointment.startAt.getTime() - Date.now() >= settings.cancelHours * 3_600_000;
}

/** Tareas del cron: recordatorios y reintentos con Google Calendar. */
export async function agendaCron() {
  const settings = await getAgendaSettings();
  const business = await getBusiness();
  const soon = new Date(Date.now() + settings.reminderHours * 3_600_000);
  const due = await prisma.appointment.findMany({
    where: { status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] }, reminderSentAt: null, startAt: { gt: new Date(), lte: soon } },
    include: { type: true, kit: true },
    take: 50
  });
  for (const appointment of due) {
    await notify(appointment, "reminder");
    await prisma.appointment.update({ where: { id: appointment.id }, data: { reminderSentAt: new Date() } });
  }
  let synced = 0;
  if (await calendarConnected()) {
    const pending = await prisma.appointment.findMany({ where: { googleSyncError: { not: null }, startAt: { gt: new Date() } }, include: { type: true, kit: true }, take: 20 });
    for (const appointment of pending) {
      await syncGoogle(appointment, appointment.status === "CANCELLED" ? "cancel" : appointment.googleEventId ? "update" : "create", settings.address || business.address);
      synced += 1;
    }
    const missing = await prisma.appointment.findMany({ where: { googleEventId: null, googleSyncError: null, status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] }, startAt: { gt: new Date() } }, include: { type: true, kit: true }, take: 20 });
    for (const appointment of missing) { await syncGoogle(appointment, "create", settings.address || business.address); synced += 1; }
  }
  return { reminders: due.length, synced, today: todayCuba() };
}
