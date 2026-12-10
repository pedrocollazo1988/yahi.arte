import { NextResponse } from "next/server";
import { availability } from "@/lib/agenda";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`agenda-av:${ip}`, 120, 60_000).ok) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  const url = new URL(request.url);
  const typeId = url.searchParams.get("typeId") ?? "";
  const from = url.searchParams.get("from") ?? "";
  const days = Math.min(42, Math.max(1, Number(url.searchParams.get("days")) || 31));
  const kitId = url.searchParams.get("kitId") || undefined;
  if (!typeId || !/^\d{4}-\d{2}-\d{2}$/.test(from)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const result = await availability(typeId, from, days, kitId);
  if (!result) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ days: result.days });
}
