import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { CustomerAccount } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getRequestInfo } from "@/lib/request-info";
import { emailConfigured as providerConfigured, sendEmail } from "@/lib/email";
import { brandEmail } from "@/lib/email-template";
import { logAudit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { safeRelativePath } from "@/lib/safe-redirect";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword, validateNewPassword } from "@/lib/password-server";
import type { PasswordEvaluation } from "@/lib/password-rules";

const SECURE_COOKIES = process.env.NODE_ENV === "production";
export const CUSTOMER_COOKIE = SECURE_COOKIES ? "__Host-yahi_customer_session" : "yahi_customer_session";
const PENDING_COOKIE = SECURE_COOKIES ? "__Host-yahi_customer_2fa" : "yahi_customer_2fa";

const CODE_TTL_MS = 10 * 60 * 1000;
const CODE_MAX_ATTEMPTS = 5;
const CODE_RATE_WINDOW_MS = 15 * 60 * 1000;
const CODE_RATE_LIMIT = 5;
// Sesión de clientes (OWASP / NIST SP 800-63B): se cierra tras 30 min sin actividad
// y, como máximo, 12 h después de entrar.
const IDLE_MS = 30 * 60 * 1000;
const ABSOLUTE_MS = 12 * 60 * 60 * 1000;
const TOUCH_EVERY_MS = 60 * 1000;

const PASSWORD_WINDOW_MS = 15 * 60 * 1000;
const PASSWORD_MAX_FAILURES = 10;
const PASSWORD_LOCK_MS = 15 * 60 * 1000;
const PASSWORD_IP_LIMIT = 30;

const PENDING_MS = 10 * 60 * 1000;

function authSecret() {
  const secret = process.env.AUTH_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET no está configurado.");
  return "dev-only-change-me";
}

export type CustomerCodePurpose = "login" | "password" | "2fa" | "create" | "change";

export type CustomerCodeResult =
  | { ok: true; devCode?: string; emailConfigured: boolean }
  | { ok: false; error: "invalid-email" | "rate-limited" | "send-failed" | "email-not-configured" };

export type PasswordLoginResult =
  | { ok: true; maskedEmail: string; devCode?: string; emailConfigured: boolean }
  | { ok: false; error: "invalid-email" | "invalid" | "rate-limited" | "send-failed" | "email-not-configured" };

export type PasswordRegisterResult =
  | { ok: true; devCode?: string; emailConfigured?: boolean }
  | {
      ok: false;
      error:
        | "invalid-email"
        | "invalid-code"
        | "expired"
        | "too-many-attempts"
        | "not-found"
        | "weak-password"
        | "rate-limited"
        | "send-failed"
        | "email-not-configured"
        | "account-exists";
      evaluation?: PasswordEvaluation;
    };

export type PasswordResetResult =
  | { ok: true }
  | {
      ok: false;
      error:
        | "invalid-email"
        | "invalid-code"
        | "expired"
        | "too-many-attempts"
        | "not-found"
        | "weak-password"
        | "rate-limited";
      evaluation?: PasswordEvaluation;
    };

export type PasswordChangeResult =
  | { ok: true }
  | {
      ok: false;
      error:
        | "missing"
        | "no-password"
        | "invalid-current"
        | "same-password"
        | "weak-password"
        | "rate-limited"
        | "invalid-code"
        | "expired"
        | "too-many-attempts"
        | "not-found";
      evaluation?: PasswordEvaluation;
    };

export type PasswordChangeCodeResult =
  | { ok: true; maskedEmail: string; devCode?: string; emailConfigured: boolean }
  | {
      ok: false;
      error:
        | "missing"
        | "invalid-current"
        | "same-password"
        | "weak-password"
        | "rate-limited"
        | "invalid-email"
        | "send-failed"
        | "email-not-configured";
      evaluation?: PasswordEvaluation;
    };

const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");

// Los códigos se guardan en la base de datos solo como HMAC con AUTH_SECRET: aunque alguien leyera
// la tabla, no podría probar los 6 dígitos sin conocer el secreto del servidor.
const hashCode = (email: string, purpose: CustomerCodePurpose, code: string) =>
  createHmac("sha256", authSecret()).update(`code:${email}:${purpose}:${code}`).digest("hex");

// Formato anterior (SHA-256 sin secreto), aceptado solo para códigos emitidos antes del cambio.
const legacyHashCode = (email: string, purpose: CustomerCodePurpose, code: string) =>
  createHash("sha256").update(`${email}:${purpose}:${code}`).digest("hex");

const sign = (payload: string) => createHmac("sha256", authSecret()).update(payload).digest("base64url");

const safeEqual = (left: string, right: string) => {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
};

const cookieOptions = (maxAge: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: SECURE_COOKIES,
  path: "/",
  maxAge
});

function audit(account: { id: string; email: string }, action: string) {
  return logAudit({
    actorEmail: account.email,
    module: "customer_auth",
    action,
    entity: "customer_account",
    entityId: account.id
  }).catch((error) => console.error("[customer-auth] No se pudo registrar la auditoría.", error));
}

export function normalizeEmail(raw: string) {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email) && email.length <= 254;
}

export async function emailConfigured() {
  return providerConfigured();
}

export function googleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

export function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  return `${local.slice(0, 2)}${"•".repeat(Math.max(local.length - 2, 2))}@${domain}`;
}

export async function requestCustomerCode(
  rawEmail: string,
  purpose: CustomerCodePurpose = "login"
): Promise<CustomerCodeResult> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return { ok: false, error: "invalid-email" };

  const recent = await prisma.customerLoginCode.count({
    where: { email, purpose, createdAt: { gte: new Date(Date.now() - CODE_RATE_WINDOW_MS) } }
  });
  if (recent >= CODE_RATE_LIMIT) return { ok: false, error: "rate-limited" };

  const { ip } = await getRequestInfo();
  if (ip && !rateLimit(`customer-code:${ip}`, 30, CODE_RATE_WINDOW_MS)) {
    return { ok: false, error: "rate-limited" };
  }

  if (process.env.NODE_ENV === "production" && !(await emailConfigured())) {
    return { ok: false, error: "email-not-configured" };
  }

  const account = await prisma.customerAccount.findUnique({ where: { email } });
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");

  await prisma.customerLoginCode.updateMany({
    where: { email, purpose, consumedAt: null },
    data: { consumedAt: new Date() }
  });
  await prisma.customerLoginCode.create({
    data: {
      email,
      purpose,
      codeHash: hashCode(email, purpose, code),
      expiresAt: new Date(Date.now() + CODE_TTL_MS),
      accountId: account?.id ?? null
    }
  });

  const copy = {
    login: { subject: `Tu código de acceso: ${code}`, intro: "Tu código de acceso a Yahi@rte es" },
    "2fa": { subject: `Tu código de verificación: ${code}`, intro: "Tu código de verificación de Yahi@rte es" },
    password: {
      subject: `Restablece tu contraseña: ${code}`,
      intro: "El código para crear o restablecer tu contraseña en Yahi@rte es"
    },
    create: {
      subject: `Crea tu cuenta: ${code}`,
      intro: "El código para crear tu cuenta en Yahi@rte es"
    },
    change: {
      subject: `Confirma el cambio de contraseña: ${code}`,
      intro: "El código para confirmar el cambio de contraseña de tu cuenta en Yahi@rte es"
    }
  }[purpose];

  const content = brandEmail({
    title: copy.subject,
    intro: copy.intro,
    code,
    note: "El código caduca en 10 minutos. Si no lo pediste, ignora este mensaje."
  });
  const sent = await sendEmail({
    to: email,
    subject: copy.subject,
    text: content.text,
    html: content.html
  });
  if (!sent.ok) return { ok: false, error: "send-failed" };

  const devCode = process.env.NODE_ENV === "production" ? undefined : code;
  return { ok: true, devCode, emailConfigured: await emailConfigured() };
}

async function consumeCustomerCode(email: string, rawCode: string, purpose: CustomerCodePurpose) {
  const code = rawCode.replace(/\D/g, "");
  if (code.length !== 6) return { ok: false as const, error: "invalid-code" as const };

  const record = await prisma.customerLoginCode.findFirst({
    where: { email, purpose, consumedAt: null },
    orderBy: { createdAt: "desc" }
  });
  if (!record) return { ok: false as const, error: "not-found" as const };
  if (record.expiresAt.getTime() < Date.now()) return { ok: false as const, error: "expired" as const };
  if (record.attempts >= CODE_MAX_ATTEMPTS) return { ok: false as const, error: "too-many-attempts" as const };

  const matches =
    safeEqual(record.codeHash, hashCode(email, purpose, code)) ||
    safeEqual(record.codeHash, legacyHashCode(email, purpose, code));
  if (!matches) {
    await prisma.customerLoginCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
    return { ok: false as const, error: "invalid-code" as const };
  }

  await prisma.customerLoginCode.update({
    where: { id: record.id },
    data: { consumedAt: new Date(), attempts: { increment: 1 } }
  });
  return { ok: true as const };
}

export async function startCustomerRegistration(
  rawEmail: string,
  newPassword: string
): Promise<PasswordRegisterResult> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return { ok: false, error: "invalid-email" };

  const { ip } = await getRequestInfo();
  if (ip && !rateLimit(`customer-register:${ip}`, 20, PASSWORD_WINDOW_MS)) {
    return { ok: false, error: "rate-limited" };
  }

  const validation = await validateNewPassword(newPassword, { email });
  if (!validation.ok) {
    return { ok: false, error: "weak-password", evaluation: validation.evaluation };
  }

  const result = await requestCustomerCode(email, "create");
  if (!result.ok) return result;
  return { ok: true, devCode: result.devCode, emailConfigured: result.emailConfigured };
}

export async function registerCustomer(
  rawEmail: string,
  newPassword: string,
  rawCode: string
): Promise<PasswordRegisterResult> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return { ok: false, error: "invalid-email" };

  const { ip } = await getRequestInfo();
  if (ip && !rateLimit(`customer-register:${ip}`, 20, PASSWORD_WINDOW_MS)) {
    return { ok: false, error: "rate-limited" };
  }

  const existing = await prisma.customerAccount.findUnique({ where: { email } });
  const validation = await validateNewPassword(newPassword, {
    email,
    name: existing?.name ?? undefined
  });
  if (!validation.ok) {
    return { ok: false, error: "weak-password", evaluation: validation.evaluation };
  }

  const consumed = await consumeCustomerCode(email, rawCode, "create");
  if (!consumed.ok) return { ok: false, error: consumed.error };
  if (existing?.passwordHash) return { ok: false, error: "account-exists" };

  const passwordHash = await hashPassword(newPassword);
  const now = new Date();
  let account: CustomerAccount;
  try {
    account = existing
      ? await prisma.customerAccount.update({
          where: { id: existing.id },
          data: {
            passwordHash,
            passwordUpdatedAt: now,
            emailVerifiedAt: existing.emailVerifiedAt ?? now,
            lastLoginAt: now,
            provider: "password",
            failedLoginCount: 0,
            lockedUntil: null
          }
        })
      : await prisma.customerAccount.create({
          data: {
            email,
            passwordHash,
            passwordUpdatedAt: now,
            emailVerifiedAt: now,
            lastLoginAt: now,
            provider: "password"
          }
        });
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && (error as { code?: string }).code === "P2002") {
      return { ok: false, error: "account-exists" };
    }
    throw error;
  }

  await linkCustomer(account);
  await createCustomerSession(account.id, "password");
  await audit(account, existing ? "password_created" : "account_created");
  return { ok: true };
}

type PendingPayload = { accountId: string; exp: number; next: string; locale: string };

async function writePending(payload: PendingPayload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const jar = await cookies();
  jar.set(PENDING_COOKIE, `${body}.${sign(body)}`, cookieOptions(Math.floor(PENDING_MS / 1000)));
}

export async function readPendingPasswordTwoFactor(): Promise<PendingPayload | null> {
  const jar = await cookies();
  const token = jar.get(PENDING_COOKIE)?.value;
  if (!token) return null;
  const [body, signature] = token.split(".");
  if (!body || !signature || !safeEqual(signature, sign(body))) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as PendingPayload;
    if (!payload.accountId || !payload.exp || payload.exp <= Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function clearPendingPasswordTwoFactor() {
  const jar = await cookies();
  jar.set(PENDING_COOKIE, "", { ...cookieOptions(0), maxAge: 0 });
}

export async function startPasswordLogin(
  rawEmail: string,
  password: string,
  next: string,
  locale: string
): Promise<PasswordLoginResult> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return { ok: false, error: "invalid-email" };
  if (!password) return { ok: false, error: "invalid" };

  const { ip, userAgent } = await getRequestInfo();
  if (ip && !rateLimit(`customer-password:${ip}`, PASSWORD_IP_LIMIT, PASSWORD_WINDOW_MS)) {
    return { ok: false, error: "rate-limited" };
  }

  const account = await prisma.customerAccount.findUnique({ where: { email } });
  const now = Date.now();
  const locked = Boolean(account?.lockedUntil && account.lockedUntil.getTime() > now);

  // Se compara igualmente para no filtrar por tiempo si la cuenta no existe.
  const valid = await verifyPassword(password, account?.passwordHash ?? DUMMY_PASSWORD_HASH).catch(() => false);

  if (!account || !account.passwordHash || !valid || locked) {
    await prisma.loginAttempt.create({
      data: { email, ip: ip ?? null, userAgent: userAgent ?? null, success: false }
    });
    if (account && !locked) {
      const failures = account.failedLoginCount + 1;
      await prisma.customerAccount.update({
        where: { id: account.id },
        data: {
          failedLoginCount: failures,
          lockedUntil: failures >= PASSWORD_MAX_FAILURES ? new Date(now + PASSWORD_LOCK_MS) : account.lockedUntil
        }
      });
    }
    return { ok: false, error: "invalid" };
  }

  await prisma.customerAccount.update({
    where: { id: account.id },
    data: { failedLoginCount: 0, lockedUntil: null }
  });
  await prisma.loginAttempt.create({ data: { email, ip: ip ?? null, success: true } });

  const code = await requestCustomerCode(email, "2fa");
  if (!code.ok) return { ok: false, error: code.error };

  const safeNext = safeRelativePath(next);
  const safeLocale = locale === "en" ? "en" : "es";
  await writePending({ accountId: account.id, exp: Date.now() + PENDING_MS, next: safeNext, locale: safeLocale });
  return {
    ok: true,
    maskedEmail: maskEmail(email),
    devCode: code.devCode,
    emailConfigured: code.emailConfigured
  };
}

export async function resendPasswordTwoFactor() {
  const pending = await readPendingPasswordTwoFactor();
  if (!pending) return { ok: false as const, error: "expired" as const };
  const account = await prisma.customerAccount.findUnique({ where: { id: pending.accountId } });
  if (!account) return { ok: false as const, error: "expired" as const };
  const code = await requestCustomerCode(account.email, "2fa");
  if (!code.ok) return code;
  return { ok: true as const, devCode: code.devCode, emailConfigured: code.emailConfigured };
}

export async function completePasswordTwoFactor(rawCode: string) {
  const pending = await readPendingPasswordTwoFactor();
  if (!pending) return { ok: false as const, error: "expired" as const };

  const account = await prisma.customerAccount.findUnique({ where: { id: pending.accountId } });
  if (!account) return { ok: false as const, error: "expired" as const };

  const consumed = await consumeCustomerCode(account.email, rawCode, "2fa");
  if (!consumed.ok) return { ok: false as const, error: consumed.error };

  await prisma.customerAccount.update({
    where: { id: account.id },
    data: { lastLoginAt: new Date(), provider: "password", emailVerifiedAt: account.emailVerifiedAt ?? new Date() }
  });
  await createCustomerSession(account.id, "password");
  await clearPendingPasswordTwoFactor();
  await audit(account, "password_login");
  const next = safeRelativePath(pending.next);
  return { ok: true as const, next, locale: pending.locale === "en" ? "en" : "es" };
}

export async function requestPasswordResetCode(rawEmail: string) {
  return requestCustomerCode(rawEmail, "password");
}

export async function resetCustomerPassword(
  rawEmail: string,
  rawCode: string,
  newPassword: string
): Promise<PasswordResetResult> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) return { ok: false, error: "invalid-email" };

  const { ip } = await getRequestInfo();
  if (ip && !rateLimit(`customer-reset:${ip}`, 20, PASSWORD_WINDOW_MS)) {
    return { ok: false, error: "rate-limited" };
  }

  const account = await prisma.customerAccount.findUnique({ where: { email } });
  const validation = await validateNewPassword(newPassword, { email, name: account?.name ?? undefined });
  if (!validation.ok) return { ok: false, error: "weak-password", evaluation: validation.evaluation };

  const consumed = await consumeCustomerCode(email, rawCode, "password");
  if (!consumed.ok) return { ok: false, error: consumed.error };

  const passwordHash = await hashPassword(newPassword);
  const now = new Date();

  const updated = await prisma.customerAccount.upsert({
    where: { email },
    update: {
      passwordHash,
      passwordUpdatedAt: now,
      emailVerifiedAt: account?.emailVerifiedAt ?? now,
      lastLoginAt: now,
      provider: "password",
      failedLoginCount: 0,
      lockedUntil: null
    },
    create: {
      email,
      passwordHash,
      passwordUpdatedAt: now,
      emailVerifiedAt: now,
      lastLoginAt: now,
      provider: "password"
    }
  });

  await prisma.customerSession.updateMany({
    where: { accountId: updated.id, revokedAt: null },
    data: { revokedAt: now }
  });
  await linkCustomer(updated);
  await createCustomerSession(updated.id, "password");
  await audit(updated, account?.passwordHash ? "password_reset" : "password_created");
  return { ok: true };
}

/**
 * Primer paso del cambio de contraseña desde «Mi cuenta»: comprueba la contraseña actual y la nueva,
 * y envía al correo de la cuenta un código de 6 dígitos (propósito "change") guardado en la base.
 */
export async function requestPasswordChangeCode(
  accountId: string,
  currentPassword: string,
  newPassword: string
): Promise<PasswordChangeCodeResult> {
  const account = await prisma.customerAccount.findUnique({ where: { id: accountId } });
  if (!account) return { ok: false, error: "missing" };

  const { ip } = await getRequestInfo();
  if (ip && !rateLimit(`customer-change:${ip}`, 20, PASSWORD_WINDOW_MS)) {
    return { ok: false, error: "rate-limited" };
  }

  if (account.passwordHash) {
    const valid = await verifyPassword(currentPassword, account.passwordHash);
    if (!valid) return { ok: false, error: "invalid-current" };
    if (await verifyPassword(newPassword, account.passwordHash)) return { ok: false, error: "same-password" };
  }

  const validation = await validateNewPassword(newPassword, {
    email: account.email,
    name: account.name ?? undefined
  });
  if (!validation.ok) return { ok: false, error: "weak-password", evaluation: validation.evaluation };

  const code = await requestCustomerCode(account.email, "change");
  if (!code.ok) return { ok: false, error: code.error };
  await audit(account, "password_change_code_sent");
  return { ok: true, maskedEmail: maskEmail(account.email), devCode: code.devCode, emailConfigured: code.emailConfigured };
}

export async function changeCustomerPassword(
  accountId: string,
  sessionId: string,
  currentPassword: string,
  newPassword: string,
  rawCode: string
): Promise<PasswordChangeResult> {
  const account = await prisma.customerAccount.findUnique({ where: { id: accountId } });
  if (!account) return { ok: false, error: "missing" };
  if (!account.passwordHash) return { ok: false, error: "no-password" };

  const { ip } = await getRequestInfo();
  if (ip && !rateLimit(`customer-change:${ip}`, 20, PASSWORD_WINDOW_MS)) {
    return { ok: false, error: "rate-limited" };
  }

  const valid = await verifyPassword(currentPassword, account.passwordHash);
  if (!valid) return { ok: false, error: "invalid-current" };
  if (await verifyPassword(newPassword, account.passwordHash)) return { ok: false, error: "same-password" };

  const validation = await validateNewPassword(newPassword, {
    email: account.email,
    name: account.name ?? undefined
  });
  if (!validation.ok) return { ok: false, error: "weak-password", evaluation: validation.evaluation };

  const consumed = await consumeCustomerCode(account.email, rawCode, "change");
  if (!consumed.ok) return { ok: false, error: consumed.error };

  await prisma.customerAccount.update({
    where: { id: account.id },
    data: { passwordHash: await hashPassword(newPassword), passwordUpdatedAt: new Date() }
  });
  await prisma.customerSession.updateMany({
    where: { accountId: account.id, id: { not: sessionId }, revokedAt: null },
    data: { revokedAt: new Date() }
  });
  await audit(account, "password_changed");
  return { ok: true };
}

export async function setCustomerPassword(
  accountId: string,
  newPassword: string,
  rawCode: string
): Promise<PasswordChangeResult> {
  const account = await prisma.customerAccount.findUnique({ where: { id: accountId } });
  if (!account) return { ok: false, error: "missing" };
  if (account.passwordHash) return { ok: false, error: "no-password" };

  const { ip } = await getRequestInfo();
  if (ip && !rateLimit(`customer-change:${ip}`, 20, PASSWORD_WINDOW_MS)) {
    return { ok: false, error: "rate-limited" };
  }

  const validation = await validateNewPassword(newPassword, {
    email: account.email,
    name: account.name ?? undefined
  });
  if (!validation.ok) return { ok: false, error: "weak-password", evaluation: validation.evaluation };

  const consumed = await consumeCustomerCode(account.email, rawCode, "change");
  if (!consumed.ok) return { ok: false, error: consumed.error };

  await prisma.customerAccount.update({
    where: { id: account.id },
    data: {
      passwordHash: await hashPassword(newPassword),
      passwordUpdatedAt: new Date(),
      provider: "password",
      emailVerifiedAt: account.emailVerifiedAt ?? new Date()
    }
  });
  await audit(account, "password_created");
  return { ok: true };
}

export async function linkCustomer(account: CustomerAccount) {
  if (account.customerId) return;
  const customer = await prisma.customer.findFirst({
    where: { email: { equals: account.email }, deletedAt: null },
    orderBy: { createdAt: "asc" }
  });
  if (!customer) return;
  await prisma.customerAccount.update({ where: { id: account.id }, data: { customerId: customer.id } });
}

export async function createCustomerSession(accountId: string, provider: "code" | "google" | "password") {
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
  // createdAt también cuenta: las sesiones abiertas antes de acortar el plazo caducan igual.
  if (idleExpired || session.expiresAt.getTime() < now || session.createdAt.getTime() < now - ABSOLUTE_MS) {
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
  jar.set(PENDING_COOKIE, "", { ...cookieOptions(0), maxAge: 0 });
}

export const customerIdleMs = IDLE_MS;

/** Borra de la base los códigos caducados o ya usados hace más de un día (lo llama el cron de la tienda). */
export async function purgeCustomerCodes() {
  const cutoff = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const result = await prisma.customerLoginCode.deleteMany({
    where: { OR: [{ expiresAt: { lt: cutoff } }, { consumedAt: { lt: cutoff } }] }
  });
  return result.count;
}
