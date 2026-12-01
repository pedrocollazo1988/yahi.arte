import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

const STATE_COOKIE = "yahi_google_state";

const safePath = (value: string | null) =>
  value && value.startsWith("/") && !value.startsWith("//") ? value : "";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.GOOGLE_CLIENT_SECRET;
  const locale = url.searchParams.get("locale") === "en" ? "en" : "es";
  const next = safePath(url.searchParams.get("next"));

  if (!clientId || !secret) {
    return NextResponse.redirect(new URL(`/${locale}/entrar?error=google-config`, url.origin));
  }

  const nonce = randomBytes(16).toString("base64url");
  const state = Buffer.from(JSON.stringify({ nonce, next, locale })).toString("base64url");
  const jar = await cookies();
  jar.set(STATE_COOKIE, nonce, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600
  });

  const authorize = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorize.searchParams.set("client_id", clientId);
  authorize.searchParams.set("redirect_uri", new URL("/api/auth/google/callback", url.origin).toString());
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("scope", "openid email profile");
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("prompt", "select_account");

  return NextResponse.redirect(authorize.toString());
}
