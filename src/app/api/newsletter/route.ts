import { NextResponse } from "next/server";
import { db, isEmail } from "@/lib/server-store";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const clientIp = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
  request.headers.get("x-real-ip") ||
  "unknown";

export async function GET() {
  const count = await prisma.subscriber.count({ where: { status: "active" } }).catch(() => db.subscribers.length);
  return NextResponse.json({ count });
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
    const source = String(body.source ?? "footer").slice(0, 80);
    await prisma.subscriber.upsert({
      where: { email },
      update: { status: "active", unsubscribedAt: null },
      create: { email, source, consentAt: new Date(), status: "active" }
    }).catch(() => {
      if (!db.subscribers.some((subscriber) => subscriber.email === email)) {
        db.subscribers.push({ email, locale: body.locale, source, date: new Date().toISOString() });
      }
    });

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
