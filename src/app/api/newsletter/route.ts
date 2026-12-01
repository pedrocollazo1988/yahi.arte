import { NextResponse } from "next/server";
import { db, isEmail } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json({ count: db.subscribers.length });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!isEmail(body?.email)) return NextResponse.json({ error: "invalid_email" }, { status: 400 });
    if (!db.subscribers.some((s) => s.email === body.email)) {
      db.subscribers.push({ email: body.email, locale: body.locale, source: body.source ?? "footer", date: new Date().toISOString() });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
