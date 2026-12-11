import "server-only";

import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import { generateSecret, generateURI, verify } from "otplib";
import type { Role, Session, User } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { logAudit } from "@/lib/audit";
import { getRequestInfo } from "@/lib/request-info";
import { hasPermission, type AccessControl } from "@/lib/permissions";
import { sendEmail } from "@/lib/email";
import { brandEmail } from "@/lib/email-template";

export const SESSION_COOKIE = "yahi_admin_session";
export const PENDING_2FA_COOKIE = "yahi_admin_2fa";
// Plazos de sesión del panel (OWASP Session Management / NIST SP 800-63B, AAL2):
// cierre por inactividad a los 15 min y cierre obligatorio a las 8 h aunque haya actividad.
// «Recordarme» solo mantiene la cookie si se cierra el navegador; nunca alarga las 8 h.
const IDLE_MS = 15 * 60 * 1000;
const REMEMBER_MS = 8 * 60 * 60 * 1000;
const DEFAULT_MS = 8 * 60 * 60 * 1000;
const PENDING_MS = 5 * 60 * 1000;
const AUTH_SECRET = process.env.AUTH_SECRET ?? "dev-only-change-me";

export type AuthContext = AccessControl & {
  session: Session;
  user: User & { role: Role };
};

export type LoginResult =
  | { ok: true; twoFactor: boolean }
  | { ok: false; error: "invalid" | "locked" | "inactive" };

const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");

const sign = (payload: string) =>
  createHmac("sha256", AUTH_SECRET).update(payload).digest("base64url");

const safeEqual = (left: string, right: string) => {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
};

const cookieOptions = (maxAge?: number) => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  ...(maxAge ? { maxAge } : {})
});

async function clearCookie(name: string) {
  const jar = await cookies();
  jar.set(name, "", { ...cookieOptions(), maxAge: 0, path: name === PENDING_2FA_COOKIE ? "/admin" : "/" });
}

async function createSession(
  userId: string,
  options: { rememberMe: boolean; ip?: string | null; userAgent?: string | null; location?: string | null }
) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + (options.rememberMe ? REMEMBER_MS : DEFAULT_MS));
  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      userAgent: options.userAgent ?? null,
      ip: options.ip ?? null,
      location: options.location ?? null,
      rememberMe: options.rememberMe,
      expiresAt
    }
  });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, cookieOptions(options.rememberMe ? Math.floor(REMEMBER_MS / 1000) : undefined));
  return token;
}

export const getAuth = cache(async (): Promise<AuthContext | null> => {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const record = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    include: {
      user: {
        include: {
          role: { include: { permissions: { include: { permission: true } } } },
          permissions: { include: { permission: true } }
        }
      }
    }
  });

  const now = Date.now();
  // getAuth runs while rendering Server Components, where cookies are read-only.
  // Clearing the cookie here throws and turns every admin route into a 500, so an
  // invalid session is just ignored; the stale cookie is overwritten on next login.
  if (!record || record.revokedAt || record.expiresAt.getTime() <= now || record.user.status !== "ACTIVE") {
    return null;
  }

  if (record.lastSeenAt.getTime() < now - IDLE_MS || record.createdAt.getTime() < now - DEFAULT_MS) {
    await prisma.session.update({ where: { id: record.id }, data: { revokedAt: new Date() } }).catch(() => undefined);
    return null;
  }

  if (now - record.lastSeenAt.getTime() > 60_000) {
    await prisma.session.update({ where: { id: record.id }, data: { lastSeenAt: new Date() } }).catch(() => undefined);
  }

  const permissionKeys = new Set<string>();
  for (const rolePermission of record.user.role.permissions) {
    if (rolePermission.allowed) permissionKeys.add(rolePermission.permission.key);
  }
  for (const userPermission of record.user.permissions) {
    if (userPermission.allowed) permissionKeys.add(userPermission.permission.key);
    else permissionKeys.delete(userPermission.permission.key);
  }

  return {
    session: record,
    user: record.user,
    roleKey: record.user.role.key,
    permissionKeys
  };
});

export async function requireAuth() {
  const auth = await getAuth();
  if (!auth) redirect("/admin/login");
  return auth;
}

export async function requirePermission(permission: string) {
  const auth = await requireAuth();
  if (!hasPermission(auth, permission)) redirect("/admin/sin-permiso");
  return auth;
}

export async function login(email: string, password: string, rememberMe: boolean): Promise<LoginResult> {
  const normalized = email.trim().toLowerCase();
  const info = await getRequestInfo();
  const since = new Date(Date.now() - 15 * 60 * 1000);
  const recentFailures = await prisma.loginAttempt.count({
    where: { email: normalized, success: false, createdAt: { gte: since } }
  });
  if (recentFailures >= 5) return { ok: false, error: "locked" };

  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (!user) {
    await prisma.loginAttempt.create({ data: { email: normalized, ip: info.ip, userAgent: info.userAgent, success: false } });
    await bcrypt.compare(password, "$2b$12$C6UzMDM.H6dfI/f/IKcEeO7Z0n8lKZ5P7r5X1h9Xk5H9f0b4z6G5u").catch(() => undefined);
    return { ok: false, error: "invalid" };
  }
  if (user.status !== "ACTIVE") {
    await prisma.loginAttempt.create({ data: { email: normalized, ip: info.ip, userAgent: info.userAgent, success: false } });
    return { ok: false, error: "inactive" };
  }
  if (user.lockedUntil && user.lockedUntil.getTime() > Date.now()) return { ok: false, error: "locked" };

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    await prisma.loginAttempt.create({ data: { email: normalized, ip: info.ip, userAgent: info.userAgent, success: false } });
    const failures = await prisma.loginAttempt.count({ where: { email: normalized, success: false, createdAt: { gte: since } } });
    if (failures >= 5) {
      await prisma.user.update({ where: { id: user.id }, data: { lockedUntil: new Date(Date.now() + 15 * 60 * 1000) } });
    }
    await logAudit({ userId: user.id, actorEmail: user.email, module: "auth", action: "login_failed", entity: "user", entityId: user.id });
    return { ok: false, error: "invalid" };
  }

  await prisma.loginAttempt.deleteMany({ where: { email: normalized, success: false } });
  await prisma.loginAttempt.create({ data: { email: normalized, ip: info.ip, userAgent: info.userAgent, success: true } });
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date(), lockedUntil: null } });
  await logAudit({ userId: user.id, actorEmail: user.email, module: "auth", action: "login", entity: "user", entityId: user.id });

  if (user.twoFactorEnabled) {
    const exp = Date.now() + PENDING_MS;
    const payload = `${user.id}.${exp}.${rememberMe ? "1" : "0"}`;
    const jar = await cookies();
    jar.set(PENDING_2FA_COOKIE, `${payload}.${sign(payload)}`, {
      ...cookieOptions(Math.floor(PENDING_MS / 1000)),
      path: "/admin"
    });
    return { ok: true, twoFactor: true };
  }

  await createSession(user.id, { rememberMe, ip: info.ip, userAgent: info.userAgent, location: info.location });
  return { ok: true, twoFactor: false };
}

async function readPending2fa() {
  const jar = await cookies();
  const token = jar.get(PENDING_2FA_COOKIE)?.value;
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4) return null;
  const [userId, exp, remember, signature] = parts;
  const payload = `${userId}.${exp}.${remember}`;
  if (!safeEqual(signature, sign(payload))) return null;
  if (Number(exp) <= Date.now()) return null;
  return { userId, rememberMe: remember === "1" };
}

export async function hasPendingTwoFactor() {
  return Boolean(await readPending2fa());
}

export async function completeTwoFactor(code: string): Promise<{ ok: true } | { ok: false; error: "expired" | "invalid" }> {
  const pending = await readPending2fa();
  if (!pending) return { ok: false, error: "expired" };
  const user = await prisma.user.findUnique({ where: { id: pending.userId }, include: { twoFactor: true } });
  if (!user || !user.twoFactor?.enabled) return { ok: false, error: "expired" };

  const normalized = code.replace(/\s+/g, "").toUpperCase();
  let valid = false;
  if (/^\d{6}$/.test(normalized)) {
    const result = await verify({ secret: user.twoFactor.secret, token: normalized, epochTolerance: 1 });
    valid = result.valid;
  }

  if (!valid) {
    const stored = Array.isArray(user.twoFactor.recoveryCodes) ? (user.twoFactor.recoveryCodes as string[]) : [];
    const codeHash = hashToken(normalized);
    const index = stored.indexOf(codeHash);
    if (index >= 0) {
      valid = true;
      stored.splice(index, 1);
      await prisma.twoFactor.update({ where: { userId: user.id }, data: { recoveryCodes: stored } });
    }
  }

  if (!valid) return { ok: false, error: "invalid" };

  const info = await getRequestInfo();
  await createSession(user.id, { rememberMe: pending.rememberMe, ip: info.ip, userAgent: info.userAgent, location: info.location });
  await clearCookie(PENDING_2FA_COOKIE);
  await logAudit({ userId: user.id, actorEmail: user.email, module: "auth", action: "2fa_login", entity: "user", entityId: user.id });
  return { ok: true };
}

export async function logout() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    const session = await prisma.session.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { user: true }
    });
    if (session) {
      await prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
      await logAudit({ userId: session.userId, actorEmail: session.user.email, module: "auth", action: "logout", entity: "session", entityId: session.id });
    }
  }
  await clearCookie(SESSION_COOKIE);
}

export async function touchSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  const result = await prisma.session.updateMany({
    where: { tokenHash: hashToken(token), revokedAt: null, expiresAt: { gt: new Date() } },
    data: { lastSeenAt: new Date() }
  });
  return result.count > 0;
}

export async function getSessions(userId: string, currentId?: string) {
  const sessions = await prisma.session.findMany({
    where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { lastSeenAt: "desc" }
  });
  return sessions.map((session) => ({ ...session, current: session.id === currentId }));
}

export async function revokeSession(sessionId: string, userId: string) {
  const session = await prisma.session.findFirst({ where: { id: sessionId, userId } });
  if (!session) return;
  await prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user) await logAudit({ userId, actorEmail: user.email, module: "auth", action: "session_revoked", entity: "session", entityId: session.id });
}

export async function revokeOtherSessions(userId: string, currentId: string) {
  await prisma.session.updateMany({
    where: { userId, id: { not: currentId }, revokedAt: null },
    data: { revokedAt: new Date() }
  });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user) await logAudit({ userId, actorEmail: user.email, module: "auth", action: "sessions_revoked_all", entity: "user", entityId: userId });
}

export async function setupTwoFactor(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, include: { twoFactor: true } });
  if (!user) throw new Error("Usuario no encontrado");
  if (user.twoFactor?.enabled) return { already: true, secret: user.twoFactor.secret, uri: "" };
  const secret = user.twoFactor?.secret ?? generateSecret();
  await prisma.twoFactor.upsert({
    where: { userId },
    update: { secret },
    create: { userId, secret }
  });
  const uri = generateURI({ issuer: "Yahi@rte", label: user.email, secret });
  return { already: false, secret, uri };
}

export async function enableTwoFactor(userId: string, code: string) {
  const twoFactor = await prisma.twoFactor.findUnique({ where: { userId } });
  if (!twoFactor) return { ok: false as const, error: "missing" };
  const result = await verify({ secret: twoFactor.secret, token: code.replace(/\s+/g, ""), epochTolerance: 1 });
  if (!result.valid) return { ok: false as const, error: "invalid" };
  const codes = Array.from({ length: 8 }, () => randomBytes(5).toString("hex").toUpperCase());
  await prisma.twoFactor.update({
    where: { userId },
    data: { enabled: true, confirmedAt: new Date(), recoveryCodes: codes.map(hashToken) }
  });
  await prisma.user.update({ where: { id: userId }, data: { twoFactorEnabled: true } });
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user) await logAudit({ userId, actorEmail: user.email, module: "auth", action: "2fa_enabled", entity: "user", entityId: userId });
  return { ok: true as const, codes };
}

export async function disableTwoFactor(userId: string, password: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { ok: false as const, error: "missing" };
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return { ok: false as const, error: "password" };
  await prisma.twoFactor.update({ where: { userId }, data: { enabled: false, recoveryCodes: [] } });
  await prisma.user.update({ where: { id: userId }, data: { twoFactorEnabled: false } });
  await logAudit({ userId, actorEmail: user.email, module: "auth", action: "2fa_disabled", entity: "user", entityId: userId });
  return { ok: true as const };
}

export async function requestPasswordReset(email: string) {
  const normalized = email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email: normalized } });
  if (user) {
    const token = randomBytes(32).toString("base64url");
    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) }
    });
    const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    const link = `${base}/admin/restablecer?token=${token}`;
    const content = brandEmail({
      title: "Recupera tu acceso al panel",
      intro: `Hola ${user.name}, recibimos una solicitud para cambiar tu contraseña.`,
      action: { label: "Crear una contraseña nueva", href: link },
      note: "El enlace vence en 1 hora. Si no fuiste tú, ignora este correo."
    });
    await sendEmail({
      to: user.email,
      subject: "Recupera tu acceso al panel de Yahi@rte",
      html: content.html,
      text: content.text
    });
    if (process.env.NODE_ENV !== "production") console.info(`[auth:reset] ${link}`);
  }
}

export async function resetPassword(token: string, newPassword: string) {
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.usedAt || record.expiresAt.getTime() <= Date.now()) return { ok: false as const, error: "invalid" };
  const user = await prisma.user.findUnique({ where: { id: record.userId } });
  await prisma.$transaction([
    prisma.user.update({ where: { id: record.userId }, data: { passwordHash: await bcrypt.hash(newPassword, 12), lockedUntil: null } }),
    prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.session.updateMany({ where: { userId: record.userId, revokedAt: null }, data: { revokedAt: new Date() } })
  ]);
  await logAudit({ userId: record.userId, actorEmail: user?.email ?? "system", module: "auth", action: "password_reset", entity: "user", entityId: record.userId });
  return { ok: true as const };
}

export async function changePassword(userId: string, currentPassword: string, newPassword: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { ok: false as const, error: "missing" };
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return { ok: false as const, error: "password" };
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(newPassword, 12) } });
  await logAudit({ userId, actorEmail: user.email, module: "auth", action: "password_changed", entity: "user", entityId: userId });
  return { ok: true as const };
}
