import { NextResponse } from "next/server";
import { getCustomer, customerIdleMs, emailConfigured, googleConfigured } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCustomer();
  return NextResponse.json(
    {
      authenticated: Boolean(customer),
      email: customer?.account.email ?? null,
      name: customer?.account.name ?? null,
      idleMs: customerIdleMs,
      googleEnabled: googleConfigured(),
      emailEnabled: await emailConfigured()
    },
    { headers: { "cache-control": "no-store" } }
  );
}
