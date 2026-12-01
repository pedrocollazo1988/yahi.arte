import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const configured = Boolean(process.env.DATABASE_URL);
  const authSecret = Boolean(process.env.AUTH_SECRET);
  let database = false;
  if (configured) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = true;
    } catch {
      database = false;
    }
  }
  const ok = configured && database && authSecret;
  return NextResponse.json(
    { ok, configured, database, authSecret },
    { status: ok ? 200 : 503 }
  );
}
