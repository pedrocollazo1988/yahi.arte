import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { authUrl, googleCalendarConfigured } from "@/lib/google-calendar";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET() {
  const auth = await getAuth();
  if (!auth || !hasPermission(auth, "settings.edit")) return NextResponse.redirect(`${site.url}/admin/login`);
  if (!googleCalendarConfigured()) return NextResponse.redirect(`${site.url}/admin/citas?tab=google&error=config`);
  const state = randomBytes(18).toString("base64url");
  const response = NextResponse.redirect(authUrl(state));
  response.cookies.set("yahi_gcal_state", state, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 600 });
  return response;
}
