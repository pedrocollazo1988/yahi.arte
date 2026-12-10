import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { priceLines } from "@/lib/pricing";
import { rateLimit } from "@/lib/rate-limit";
import { isEmailText } from "@/lib/validation";

export const dynamic = "force-dynamic";

const TTL_MS = 24 * 60 * 60 * 1000;

// Carrito de invitado guardado en el servidor (solo si deja su correo y acepta el recordatorio).
// Se borra a las 24 horas desde el último cambio (cron /api/cron/tienda).
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`guest-cart:${ip}`, 30, 10 * 60_000).ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  try {
    const body = await request.json();
    const token = String(body?.token ?? "");
    const email = String(body?.email ?? "").trim().toLowerCase();
    if (!/^[0-9a-f-]{20,60}$/i.test(token) || !isEmailText(email) || body?.consent !== true) return NextResponse.json({ error: "invalid" }, { status: 400 });
    const items = Array.isArray(body?.items) ? body.items.slice(0, 60) : [];
    if (items.length === 0) {
      await prisma.guestCart.deleteMany({ where: { token } });
      return NextResponse.json({ ok: true });
    }
    const priced = await priceLines(items, body?.locale === "en" ? "en" : "es");
    const data = {
      email,
      name: String(body?.name ?? "").slice(0, 80) || null,
      items: JSON.parse(JSON.stringify({ locale: body?.locale === "en" ? "en" : "es", items, lines: priced.lines.map((line) => ({ name: line.name, qty: line.qty, total: line.total })) })),
      totalUsd: priced.subtotal,
      consent: true,
      expiresAt: new Date(Date.now() + TTL_MS)
    };
    await prisma.guestCart.upsert({ where: { token }, update: data, create: { token, ...data } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[cart/guest]", error);
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
