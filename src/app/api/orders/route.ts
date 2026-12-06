import { NextResponse } from "next/server";
import { db, isEmail } from "@/lib/server-store";
import { getCustomer } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const email = customer.account.email.toLowerCase();
  const orders = db.orders.filter((order) => String(order.email ?? "").toLowerCase() === email);
  return NextResponse.json({ orders });
}

export async function POST(request: Request) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    if (!body?.id || !body?.customer || !body?.phone || !body?.address || !isEmail(body?.email) || !Array.isArray(body?.items) || body.items.length === 0) {
      return NextResponse.json({ error: "invalid_order" }, { status: 400 });
    }
    const order = {
      ...body,
      email: customer.account.email,
      customerId: customer.account.customerId ?? null,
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
