import { NextResponse } from "next/server";
import { signOutCustomer } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  await signOutCustomer();
  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  await signOutCustomer();
  return NextResponse.redirect(new URL(url.searchParams.get("next") || "/", url.origin));
}
