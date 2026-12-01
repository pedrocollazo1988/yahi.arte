import { NextResponse } from "next/server";
import { getCustomer, customerIdleMs } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCustomer();
  return NextResponse.json(
    {
      authenticated: Boolean(customer),
      email: customer?.account.email ?? null,
      name: customer?.account.name ?? null,
      idleMs: customerIdleMs
    },
    { headers: { "cache-control": "no-store" } }
  );
}
