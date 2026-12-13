import { NextResponse } from "next/server";
import { bookAppointment } from "@/lib/agenda";
import { rateLimit } from "@/lib/rate-limit";
import { appointmentSchema, cleanIdCard, cleanPhone, issuesToErrors } from "@/lib/validation";
import { depositPercentFor } from "@/lib/store-options";
import { getCustomer } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`agenda-book:${ip}`, 6, 10 * 60_000).ok) {
    return NextResponse.json({ error: "rate_limited", message: "Has hecho varias reservas seguidas. Espera unos minutos." }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  const locale = body.locale === "en" ? "en" : "es";
  const parsed = appointmentSchema(locale).safeParse({ ...body, typeId: String(body.typeId ?? ""), date: String(body.date ?? ""), name: String(body.name ?? ""), email: String(body.email ?? ""), phone: String(body.phone ?? ""), idCard: String(body.idCard ?? ""), deposit: body.deposit === true, terms: body.terms === true, kitId: body.kitId || undefined, time: body.time || undefined, notes: body.notes || undefined });
  if (!parsed.success) return NextResponse.json({ error: "invalid", errors: issuesToErrors(parsed.error) }, { status: 400 });
  const customer = await getCustomer();
  try {
    const depositPercent = parsed.data.kitId ? await depositPercentFor(parsed.data.deposit === true) : 0;
    const result = await bookAppointment({ ...parsed.data, phone: cleanPhone(parsed.data.phone), idCard: cleanIdCard(parsed.data.idCard), depositPercent, customerId: customer?.account.customerId ?? null, locale });
    if (!result.ok) {
      const message = result.error === "taken"
        ? (locale === "es" ? "Ese día u hora acaba de ocuparse. Elige otro, por favor." : "That day or time was just taken. Please choose another.")
        : (locale === "es" ? "Ese tipo de cita no está disponible." : "That appointment type is not available.");
      return NextResponse.json({ error: result.error, message, errors: { date: message } }, { status: 409 });
    }
    return NextResponse.json({ ok: true, code: result.appointment.code, token: result.appointment.token, status: result.appointment.status }, { status: 201 });
  } catch (error) {
    console.error("[agenda/book]", error);
    return NextResponse.json({ error: "server_error", message: locale === "es" ? "No pudimos guardar la reserva. Inténtalo de nuevo o escríbenos por WhatsApp." : "We could not save the booking. Try again or message us on WhatsApp." }, { status: 500 });
  }
}
