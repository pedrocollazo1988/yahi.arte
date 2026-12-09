import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { emailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET() {
  const configured = Boolean(process.env.DATABASE_URL);
  const authSecret = Boolean(process.env.AUTH_SECRET);
  const email = await emailConfigured();
  const emailProvider = process.env.RESEND_API_KEY ? "resend" : process.env.BREVO_API_KEY ? "brevo" : null;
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
    { ok, configured, database, authSecret, email, emailProvider },
    { status: ok ? 200 : 503 }
  );
}
