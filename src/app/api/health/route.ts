import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const configured = Boolean(process.env.DATABASE_URL);
  let database = false;
  if (configured) {
    try {
      await prisma.$queryRaw`SELECT 1`;
      database = true;
    } catch {
      database = false;
    }
  }
  return NextResponse.json(
    { ok: configured && database, configured, database },
    { status: configured && database ? 200 : 503 }
  );
}
