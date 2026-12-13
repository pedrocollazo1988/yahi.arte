import { NextResponse } from "next/server";
import { isEmail } from "@/lib/server-store";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { brandEmail } from "@/lib/email-template";
import { rateLimit } from "@/lib/rate-limit";
import { getAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { cleanIdCard, isIdCard } from "@/lib/validation";
import { depositPercentFor } from "@/lib/store-options";

export const dynamic = "force-dynamic";

const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
  request.headers.get("x-real-ip") ||
  "unknown";

// Solo para el equipo: antes respondía a cualquiera con nombres, correos y teléfonos de los clientes.
export async function GET() {
  const auth = await getAuth();
  if (!auth || !hasPermission(auth, "events.view")) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const requests = await prisma.eventRequest.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return NextResponse.json({ requests });
}

export async function POST(request: Request) {
  const limit = rateLimit(`${request.url.includes("contact") ? "contact" : "event"}:${clientIp(request)}`, 6, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "too_many_requests" }, { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } });
  }
  try {
    const body = await request.json();
    if (!body?.name || !body?.phone || !body?.date || !body?.place || !isEmail(body?.email)) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }
    if (body.company) return NextResponse.json({ ok: true }, { status: 201 });
    if (!/^\+?\d{8,15}$/.test(String(body.phone).replace(/[\s()-]/g, ""))) return NextResponse.json({ error: "invalid_phone" }, { status: 400 });
    if (!isIdCard(String(body.idCard ?? ""))) return NextResponse.json({ error: "invalid_id_card" }, { status: 400 });
    const depositPercent = await depositPercentFor(body.deposit === true);
    const todayCuba = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana" }).format(new Date());
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(body.date)) || String(body.date) < todayCuba) return NextResponse.json({ error: "invalid_date" }, { status: 400 });

    const email = String(body.email).trim().toLowerCase();
    const customer = await prisma.customer.findFirst({ where: { email: { equals: email }, deletedAt: null } })
      ?? await prisma.customer.create({ data: { name: String(body.name).slice(0, 120), email, phone: String(body.phone).slice(0, 40), source: "event" } });

    const eventDate = new Date(`${body.date}T12:00:00`);
    if (Number.isNaN(eventDate.getTime())) return NextResponse.json({ error: "missing_fields" }, { status: 400 });

    const record = await prisma.eventRequest.create({
      data: {
        code: `EV-${Date.now().toString().slice(-8)}`,
        customerId: customer.id,
        contactName: String(body.name).slice(0, 120),
        email,
        phone: String(body.phone).slice(0, 40),
        idCard: cleanIdCard(String(body.idCard)),
        depositPercent,
        eventType: String(body.eventType ?? "evento").slice(0, 80),
        eventDate,
        place: [body.municipality ? String(body.municipality).slice(0, 120) : "", String(body.place).slice(0, 200)].filter(Boolean).join(", "),
        guests: Math.max(0, Math.trunc(Number(body.guests) || 0)),
        style: body.theme ? String(body.theme).slice(0, 120) : null,
        colors: body.colors ? String(body.colors).slice(0, 120) : null,
        services: Array.isArray(body.services) ? body.services : [],
        budgetUsd: body.budget ? Math.max(0, Number(body.budget) || 0) : null,
        inspirationUrls: body.inspiration ? [String(body.inspiration).slice(0, 500)] : [],
        notes: [
          body.notes ? String(body.notes).slice(0, 1200) : "",
          body.preferredContact ? `Contacto preferido: ${String(body.preferredContact).slice(0, 40)}` : "",
          depositPercent ? `Quiere reservar con anticipo del ${depositPercent} %` : ""
        ].filter(Boolean).join(" · ").slice(0, 1500) || null,
        source: "web",
        status: "NEW"
      }
    });

    const content = brandEmail({
      locale: body.locale === "en" ? "en" : "es",
      title: "Recibimos tu solicitud de evento",
      intro: `Gracias, ${body.name}. Ya tenemos los datos de tu ${body.eventType ?? "evento"} para el ${body.date} en ${body.place}. Te contactaremos en menos de 24 horas laborables con una propuesta.`,
      note: `Referencia: ${record.code}`
    });
    await sendEmail({
      to: email,
      subject: `Solicitud de evento ${record.code} · Yahi@rte`,
      html: content.html,
      text: content.text
    }).catch((error) => console.error("[events] No se pudo enviar la confirmación.", error));

    return NextResponse.json({ ok: true, request: record }, { status: 201 });
  } catch (error) {
    console.error("[events] No se pudo guardar la solicitud.", error);
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
