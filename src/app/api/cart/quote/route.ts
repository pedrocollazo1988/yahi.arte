import { NextResponse } from "next/server";
import { computeQuote } from "@/lib/checkout";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// Total del carrito calculado por el servidor (precios, existencias, cupón y envío).
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`quote:${ip}`, 120, 60_000).ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  try {
    const body = await request.json();
    const quote = await computeQuote({
      items: Array.isArray(body?.items) ? body.items : [],
      coupon: typeof body?.coupon === "string" ? body.coupon : undefined,
      email: typeof body?.email === "string" ? body.email : undefined,
      fulfillment: body?.fulfillment === "pickup" ? "pickup" : body?.fulfillment === "delivery" ? "delivery" : undefined,
      zoneId: typeof body?.zoneId === "string" ? body.zoneId : undefined,
      locale: body?.locale === "en" ? "en" : "es"
    });
    return NextResponse.json(quote);
  } catch (error) {
    console.error("[cart/quote]", error);
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
