import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { canCustomerChange, changeAppointmentStatus, getAgendaSettings, rescheduleAppointment } from "@/lib/agenda";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// El cliente cambia o cancela su cita con el enlace seguro del correo.
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`agenda-manage:${ip}`, 20, 10 * 60_000).ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  const es = body.locale !== "en";
  const token = String(body.token ?? "");
  if (token.length < 20) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const appointment = await prisma.appointment.findUnique({ where: { token } });
  if (!appointment) return NextResponse.json({ error: "not_found" }, { status: 404 });
  const settings = await getAgendaSettings();
  if (!canCustomerChange(appointment, settings)) {
    return NextResponse.json({ error: "too_late", message: es ? `Los cambios se hacen con al menos ${settings.cancelHours} horas de antelación. Escríbenos por WhatsApp.` : `Changes need ${settings.cancelHours} hours' notice. Message us on WhatsApp.` }, { status: 409 });
  }
  if (body.action === "cancel") {
    await changeAppointmentStatus(appointment.id, "CANCELLED", es ? "Cancelada por el cliente" : "Cancelled by the customer");
    return NextResponse.json({ ok: true });
  }
  if (body.action === "reschedule") {
    const date = String(body.date ?? "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return NextResponse.json({ error: "invalid", message: es ? "Elige una fecha." : "Choose a date." }, { status: 400 });
    const result = await rescheduleAppointment(appointment.id, date, typeof body.time === "string" ? body.time : undefined);
    if (!result.ok) return NextResponse.json({ error: result.error, message: es ? "Ese día u hora no está libre. Elige otro." : "That day or time is not free. Choose another." }, { status: 409 });
    return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "invalid" }, { status: 400 });
}
