import { NextResponse } from "next/server";
import { db, isEmail } from "@/lib/server-store";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!String(body?.name ?? "").trim() || !isEmail(body?.email) || String(body?.message ?? "").trim().length < 10) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }
    if (body.company) return NextResponse.json({ ok: true }, { status: 201 });
    db.messages.unshift({ ...body, date: new Date().toISOString() });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
