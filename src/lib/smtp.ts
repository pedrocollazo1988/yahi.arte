import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";

// Envío por SMTP (por ejemplo, Gmail con contraseña de aplicación) configurado desde el panel.
// La contraseña se guarda cifrada con AUTH_SECRET y nunca vuelve al navegador.

export type SmtpSettings = {
  host: string;
  port: number;
  user: string;
  fromName: string;
  passEnc?: string;
};

const KEY = "smtp";

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("AUTH_SECRET no está definido");
  return createHash("sha256").update(`smtp:${secret}`).digest();
}

export function encryptSecret(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", secretKey(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), data].map((part) => part.toString("base64")).join(".");
}

export function decryptSecret(value: string) {
  const [iv, tag, data] = value.split(".").map((part) => Buffer.from(part, "base64"));
  const decipher = createDecipheriv("aes-256-gcm", secretKey(), iv);
  decipher.setAuthTag(tag);
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8");
}

export async function getSmtpSettings(): Promise<SmtpSettings | null> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: KEY } });
    const value = row?.value as Partial<SmtpSettings> | null | undefined;
    if (!value || typeof value !== "object" || !value.host || !value.user) return null;
    return {
      host: String(value.host),
      port: Number(value.port) || 587,
      user: String(value.user),
      fromName: String(value.fromName || "Yahi@rte"),
      passEnc: value.passEnc ? String(value.passEnc) : undefined
    };
  } catch {
    return null;
  }
}

export async function smtpReady() {
  const settings = await getSmtpSettings();
  return Boolean(settings?.host && settings.user && settings.passEnc);
}

export async function saveSmtpSettings(input: { host: string; port: number; user: string; fromName: string; password?: string; clear?: boolean }) {
  const current = await getSmtpSettings();
  const value: SmtpSettings = {
    host: input.host,
    port: input.port,
    user: input.user,
    fromName: input.fromName,
    passEnc: input.clear ? undefined : input.password ? encryptSecret(input.password) : current?.passEnc
  };
  const json = JSON.parse(JSON.stringify(value));
  await prisma.setting.upsert({ where: { key: KEY }, update: { value: json }, create: { key: KEY, value: json } });
}

export async function sendWithSmtp(input: { to: string; subject: string; html: string; text?: string; attachments?: { filename: string; content: string; contentType: string; encoding?: "base64" }[]; replyTo?: string }) {
  const settings = await getSmtpSettings();
  if (!settings?.passEnc) return { ok: false as const, reason: "not_configured" as const };
  const nodemailer = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.port === 465,
    requireTLS: settings.port !== 465,
    auth: { user: settings.user, pass: decryptSecret(settings.passEnc) },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000
  });
  await transporter.sendMail({
    from: { name: settings.fromName, address: settings.user },
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    replyTo: input.replyTo,
    attachments: input.attachments?.map((file) => ({ filename: file.filename, content: file.content, contentType: file.contentType, ...(file.encoding ? { encoding: file.encoding } : {}) }))
  });
  return { ok: true as const };
}
