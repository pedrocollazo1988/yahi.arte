import { NextResponse } from "next/server";
import { db, isEmail } from "@/lib/server-store";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { emailConfigured, sendEmail } from "@/lib/email";
import { brandEmail } from "@/lib/email-template";
import { createNewsletterToken } from "@/lib/newsletter-token";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
  request.headers.get("x-real-ip") ||
  "unknown";

export async function GET() {
  try {
    const count = await prisma.subscriber.count({ where: { status: "active" } });
    return NextResponse.json({ count });
  } catch {
    return NextResponse.json({ count: db.subscribers.length });
  }
}

export async function POST(request: Request) {
  const limit = rateLimit(`newsletter:${clientIp(request)}`, 8, 60_000);
  if (!limit.ok) {
    return NextResponse.json({ error: "too_many_requests" }, { status: 429, headers: { "Retry-After": String(Math.ceil(limit.retryAfterMs / 1000)) } });
  }

  try {
    const body = await request.json();
    if (body?.company) return NextResponse.json({ ok: true }, { status: 201 });
    if (!isEmail(body?.email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 });

    const email = String(body.email).trim().toLowerCase();
    const locale = body.locale === "en" ? "en" : "es";
    const source = String(body.source ?? "footer").slice(0, 80);

    let existing: { status: string; confirmedAt: Date | null } | null = null;
    try {
      existing = await prisma.subscriber.findUnique({ where: { email }, select: { status: true, confirmedAt: true } });
    } catch {
      existing = null;
    }
    if (existing?.status === "active" && existing.confirmedAt) {
      return NextResponse.json({ ok: true, already: true }, { status: 200 });
    }

    if (!process.env.AUTH_SECRET) {
      return NextResponse.json({ error: "not_configured" }, { status: 503 });
    }
    if (!(await emailConfigured())) {
      return NextResponse.json({ error: "email_not_configured" }, { status: 503 });
    }

    try {
      await prisma.subscriber.upsert({
        where: { email },
        update: { status: "pending", locale, source, consentAt: new Date(), confirmedAt: null, unsubscribedAt: null },
        create: { email, locale, source, consentAt: new Date(), status: "pending" }
      });
    } catch {
      if (!db.subscribers.some((subscriber) => subscriber.email === email)) {
        db.subscribers.push({ email, locale, source, date: new Date().toISOString() });
      }
    }

    const confirmToken = createNewsletterToken(email, locale, "confirm");
    const unsubscribeToken = createNewsletterToken(email, locale, "unsubscribe", 365);
    const confirmUrl = `${site.url}/${locale}/newsletter/confirmar?token=${encodeURIComponent(confirmToken)}`;
    const unsubscribeUrl = `${site.url}/${locale}/newsletter/baja?token=${encodeURIComponent(unsubscribeToken)}`;

    const copy = locale === "es"
      ? {
          subject: "Confirma tu suscripción a Yahi@rte",
          title: "Un último paso",
          intro: "Confirma tu correo para recibir ideas para regalar, novedades y fechas especiales. Sin ruido y con cariño.",
          action: "Confirmar mi correo",
          secondary: "No quiero recibir estos correos",
          note: "Si no te suscribiste, ignora este mensaje. No recibirás más correos hasta que confirmes."
        }
      : {
          subject: "Confirm your Yahi@rte subscription",
          title: "One last step",
          intro: "Confirm your email to receive gift ideas, news and special dates. No noise, just thoughtful notes.",
          action: "Confirm my email",
          secondary: "I don't want these emails",
          note: "If you didn't subscribe, ignore this message. You won't receive more emails until you confirm."
        };

    const content = brandEmail({
      locale,
      title: copy.title,
      intro: copy.intro,
      action: { label: copy.action, href: confirmUrl },
      secondaryAction: { label: copy.secondary, href: unsubscribeUrl },
      note: copy.note
    });

    const sent = await sendEmail({ to: email, subject: copy.subject, html: content.html, text: content.text });
    if (!sent.ok) {
      return NextResponse.json({ error: "send_failed" }, { status: 502 });
    }

    const adminEmail = process.env.ADMIN_EMAIL ?? site.email;
    if (adminEmail && adminEmail.toLowerCase() !== email) {
      const adminCopy = brandEmail({
        locale,
        title: "Nuevo suscriptor pendiente",
        intro: `${email} se suscribió desde ${source}. Está pendiente de confirmar el correo.`,
        note: `Panel: ${site.url}/admin/marketing`
      });
      await sendEmail({ to: adminEmail, subject: `Nuevo suscriptor · ${email}`, html: adminCopy.html, text: adminCopy.text })
        .catch((error) => console.error("[newsletter] No se pudo avisar a la administración.", error));
    }

    return NextResponse.json({ ok: true, pending: true, emailSent: !sent.dev }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
