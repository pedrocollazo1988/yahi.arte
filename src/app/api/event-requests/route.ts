import { NextResponse } from "next/server";
import { db } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json({ requests: db.requests });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body?.name || !body?.email || !body?.phone || !body?.date) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }
    if (body.company) return NextResponse.json({ ok: true }, { status: 201 });
    const record = { ...body, status: "new", createdAt: new Date().toISOString() };
    db.requests.unshift(record);
    return NextResponse.json({ ok: true, request: record }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
