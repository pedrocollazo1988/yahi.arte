import { NextResponse } from "next/server";
import { db } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json({ orders: db.orders });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    if (!body?.id || !body?.customer || !Array.isArray(body?.items) || body.items.length === 0) {
      return NextResponse.json({ error: "invalid_order" }, { status: 400 });
    }
    const order = {
      ...body,
      createdAt: new Date().toISOString(),
      status: "pending",
      total: Number(body.total) || 0
    };
    db.orders.unshift(order);
    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
