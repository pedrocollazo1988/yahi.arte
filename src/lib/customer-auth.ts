import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { CustomerAccount } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getRequestInfo } from "@/lib/request-info";
import { sendEmail } from "@/lib/email";

export const CUSTOMER_COOKIE = "yahi_customer_session";

const CODE_TTL_MS = 10 * 60 * 1000;
const CODE_MAX_ATTEMPTS = 5;
const CODE_RATE_WINDOW_MS = 15 * 60 * 1000;
const CODE_RATE_LIMIT = 5;
const IDLE_MS = 45 * 60 * 1000;
const ABSOLUTE_MS = 30 * 24 * 60 * 60 * 1000;
const TOUCH_EVERY_MS = 60 * 1000;

export type CustomerCodeResult =
  | { ok: true; devCode?: string; emailConfigured: boolean }
  | { ok: false; error: "invalid-email" | "rate-limited" | "send-failed" | "email-not-configured" };

export type CustomerVerifyResult =
  | { ok: true; account: CustomerAccount }
  | { ok: false; error: "invalid-email" | "invalid-code" | "expired" | "too-many-attempts" | "not-found" };

const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");

const hashCode = (email: string, code: string) =>
  createHash("sha256").update(`${email}:${code}`).digest("hex");

const safeEqual = (left: string, right: string) => {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
};

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge
});

export function normalizeEmail(raw: string) {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) && email.length <= 254;
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

export function googleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export async function requestCustomerCode(rawEmail: string): Promise<CustomerCodeResult> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return { ok: false, error: "invalid-email" };

  const recent = await prisma.customerLoginCode.count({
    where: { email, createdAt: { gte: new Date(Date.now() - CODE_RATE_WINDOW_MS) } }
  });
  if (recent >= CODE_RATE_LIMIT) return { ok: false, error: "rate-limited" };

  if (process.env.NODE_ENV === "production" && !emailConfigured()) {
    return { ok: false, error: "email-not-configured" };
  }

  const account = await prisma.customerAccount.findUnique({ where: { email } });
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");

  await prisma.customerLoginCode.updateMany({
    where: { email, consumedAt: null },
    data: { consumedAt: new Date() }
  });
  await prisma.customerLoginCode.create({
    data: {
      email,
      codeHash: hashCode(email, code),
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
      accountId: account?.id ?? null
    }
  });

  const sent = await sendEmail({
    to: email,
    subject: `Tu código de acceso: ${code}`,
    text: `Tu código de acceso a Yahi@rte es ${code}. Caduca en 10 minutos.`,
    html: `<div style="font-family:Georgia,serif;color:#111">
      <p>Tu código de acceso a Yahi@rte es</p>
      <p style="font-size:32px;letter-spacing:8px;font-weight:bold">${code}</p>
      <p style="font-size:13px;color:#666">Caduca en 10 minutos. Si no lo pediste, ignora este mensaje.</p>
    </div>`
  });
  if (!sent.ok) return { ok: false, error: "send-failed" };

  const devCode = process.env.NODE_ENV === "production" ? undefined : code;
  return { ok: true, devCode, emailConfigured: emailConfigured() };
}

export async function verifyCustomerCode(rawEmail: string, rawCode: string): Promise<CustomerVerifyResult> {
  const email = normalizeEmail(rawEmail);
  const code = rawCode.replace(/\D/g, "");
  if (!isValidEmail(email)) return { ok: false, error: "invalid-email" };
  if (code.length !== 6) return { ok: false, error: "invalid-code" };

  const record = await prisma.customerLoginCode.findFirst({
    where: { email, consumedAt: null },
    orderBy: { createdAt: "desc" }
  });
  if (!record) return { ok: false, error: "not-found" };
  if (record.expiresAt.getTime() < Date.now()) return { ok: false, error: "expired" };
  if (record.attempts >= CODE_MAX_ATTEMPTS) return { ok: false, error: "too-many-attempts" };

  if (!safeEqual(record.codeHash, hashCode(email, code))) {
    await prisma.customerLoginCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
    return { ok: false, error: "invalid-code" };
  }

  await prisma.customerLoginCode.update({
    where: { id: record.id },
    data: { consumedAt: new Date(), attempts: { increment: 1 } }
  });

  const account = await prisma.customerAccount.upsert({
    where: { email },
    update: { emailVerifiedAt: new Date(), lastLoginAt: new Date(), provider: "code" },
    create: { email, emailVerifiedAt: new Date(), lastLoginAt: new Date(), provider: "code" }
  });

  await linkCustomer(account);
  await createCustomerSession(account.id, "code");
  return { ok: true, account };
}

export async function linkCustomer(account: CustomerAccount) {
  if (account.customerId) return;
  const customer = await prisma.customer.findFirst({
    where: { email: { equals: account.email, mode: "insensitive" }, deletedAt: null },
    orderBy: { createdAt: "asc" }
  });
  if (!customer) return;
  await prisma.customerAccount.update({ where: { id: account.id }, data: { customerId: customer.id } });
}

export async function createCustomerSession(accountId: string, provider: "code" | "google") {
  const token = randomBytes(32).toString("base64url");
  const { ip, userAgent } = await getRequestInfo();
  const expiresAt = new Date(Date.now() + ABSOLUTE_MS);

  await prisma.customerSession.create({
    data: {
      accountId,
      tokenHash: hashToken(token),
      provider,
      ip: ip ?? null,
      userAgent: userAgent ?? null,
      expiresAt
    }
  });

  const jar = await cookies();
  jar.set(CUSTOMER_COOKIE, token, cookieOptions(Math.floor(ABSOLUTE_MS / 1000)));
  return token;
}

export type CustomerAuth = { account: CustomerAccount; sessionId: string; lastSeenAt: Date };

export const getCustomer = cache(async (): Promise<CustomerAuth | null> => {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.customerSession.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { account: true }
  });
  if (!session || session.revokedAt) return null;

  const now = Date.now();
  const idleExpired = now - session.lastSeenAt.getTime() > IDLE_MS;
  if (idleExpired || session.expiresAt.getTime() < now) {
    await prisma.customerSession.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
    return null;
  }

  if (now - session.lastSeenAt.getTime() > TOUCH_EVERY_MS) {
    await prisma.customerSession.update({ where: { id: session.id }, data: { lastSeenAt: new Date(now) } });
  }

  return { account: session.account, sessionId: session.id, lastSeenAt: session.lastSeenAt };
});

export async function signOutCustomer() {
  const jar = await cookies();
  const token = jar.get(CUSTOMER_COOKIE)?.value;
  if (token) {
    await prisma.customerSession.updateMany({
      where: { tokenHash: hashToken(token), revokedAt: null },
      data: { revokedAt: new Date() }
    });
  }
  jar.set(CUSTOMER_COOKIE, "", { ...cookieOptions(0), maxAge: 0 });
}

export const customerIdleMs = IDLE_MS;
