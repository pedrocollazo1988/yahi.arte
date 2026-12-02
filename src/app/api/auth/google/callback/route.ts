import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { createCustomerSession, linkCustomer, normalizeEmail } from "@/lib/customer-auth";
import { safeRelativePath } from "@/lib/safe-redirect";
import { requestOrigin } from "@/lib/request-origin";

export const dynamic = "force-dynamic";

const STATE_COOKIE = "yahi_google_state";

type GoogleState = { nonce?: string; next?: string; locale?: string };

const decodeState = (raw: string | null): GoogleState => {
  if (!raw) return {};
  try {
    return JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as GoogleState;
  } catch {
    return {};
  }
};

export async function GET(request: Request) {
  const url = new URL(request.url);
  const origin = requestOrigin(request);
  const code = url.searchParams.get("code");
  const state = decodeState(url.searchParams.get("state"));
  const locale = state.locale === "en" ? "en" : "es";
  const next = safeRelativePath(state.next) || `/${locale}/cuenta`;
  const redirectUri =
    process.env.GOOGLE_REDIRECT_URI?.trim() || new URL("/api/auth/google/callback", origin).toString();

  const jar = await cookies();
  const expected = jar.get(STATE_COOKIE)?.value;
  jar.set(STATE_COOKIE, "", { path: "/", maxAge: 0 });

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL(`/${locale}/entrar?error=google-config`, origin));
  }
  if (!code || !state.nonce || state.nonce !== expected) {
    return NextResponse.redirect(new URL(`/${locale}/entrar?error=google-state`, origin));
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: "authorization_code"
    })
  });
  if (!tokenResponse.ok) {
    return NextResponse.redirect(new URL(`/${locale}/entrar?error=google-token`, origin));
  }
  const tokens = (await tokenResponse.json()) as { access_token?: string };
  if (!tokens.access_token) {
    return NextResponse.redirect(new URL(`/${locale}/entrar?error=google-token`, origin));
  }

  const profileResponse = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${tokens.access_token}` }
  });
  if (!profileResponse.ok) {
    return NextResponse.redirect(new URL(`/${locale}/entrar?error=google-profile`, origin));
  }
  const profile = (await profileResponse.json()) as {
    sub?: string;
    email?: string;
    email_verified?: boolean;
    name?: string;
    picture?: string;
  };
  if (!profile.sub || !profile.email || profile.email_verified === false) {
    return NextResponse.redirect(new URL(`/${locale}/entrar?error=google-email`, origin));
  }

  const email = normalizeEmail(profile.email);
  const account = await prisma.customerAccount.upsert({
    where: { email },
    update: {
      googleId: profile.sub,
      name: profile.name ?? undefined,
      avatarUrl: profile.picture ?? undefined,
      emailVerifiedAt: new Date(),
      lastLoginAt: new Date(),
      provider: "google"
    },
    create: {
      email,
      googleId: profile.sub,
      name: profile.name ?? null,
      avatarUrl: profile.picture ?? null,
      emailVerifiedAt: new Date(),
      lastLoginAt: new Date(),
      provider: "google"
    }
  });

  await linkCustomer(account);
  await createCustomerSession(account.id, "google");
  return NextResponse.redirect(new URL(next, origin));
}
