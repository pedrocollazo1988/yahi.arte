import { NextResponse } from "next/server";
import { isEmail } from "@/lib/server-store";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { brandEmail } from "@/lib/email-template";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
  request.headers.get("x-real-ip") ||
  "unknown";

export async function POST(request: Request) {
  const limit = rateLimit(`${request.url.includes("contact") ? "contact" : "event"}:${clientIp(request)}`, 6, 10 * 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "too_many_requests" }, { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } });
  }
  try {
    const body = await request.json();
    if (!String(body?.name ?? "").trim() || !isEmail(body?.email) || String(body?.message ?? "").trim().length < 10) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }
    if (body.company) return NextResponse.json({ ok: true }, { status: 201 });

    const email = String(body.email).trim().toLowerCase();
    const name = String(body.name).trim().slice(0, 120);
    const phone = String(body.phone ?? "").trim().slice(0, 40);
    const customer = await prisma.customer.findFirst({ where: { email: { equals: email, mode: "insensitive" }, deletedAt: null } })
      ?? await prisma.customer.create({ data: { name, email, phone, source: "contact" } });

    const subject = String(body.subject ?? "").trim().slice(0, 160) || "Contacto desde la web";
    const message = String(body.message).trim().slice(0, 4000);
    await prisma.inboxThread.create({
      data: {
        channel: "email",
        subject,
        customerId: customer.id,
        status: "open",
        lastMessageAt: new Date(),
        messages: {
          create: {
            direction: "in",
            body: `${name} · ${email}${phone ? ` · ${phone}` : ""}\n\n${message}`
          }
        }
      }
    });

    const content = brandEmail({
      locale: body.locale === "en" ? "en" : "es",
      title: "Recibimos tu mensaje",
      intro: `Gracias, ${name}. Nuestro equipo revisará tu mensaje y te responderá en menos de 24 horas laborables.`,
      note: `Asunto: ${subject}`
    });
    await sendEmail({
      to: email,
      subject: "Recibimos tu mensaje · Yahi@rte",
      html: content.html,
      text: content.text
    }).catch((error) => console.error("[contact] No se pudo enviar la confirmación.", error));

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    console.error("[contact] No se pudo guardar el mensaje.", error);
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
