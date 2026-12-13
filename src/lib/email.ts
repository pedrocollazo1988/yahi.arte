import "server-only";
import { sendWithSmtp, smtpReady } from "@/lib/smtp";

/** content en texto, o en base64 si encoding es "base64" (PDF y otros binarios). */
export type EmailAttachment = { filename: string; content: string; contentType: string; encoding?: "base64" };
type EmailInput = { to: string; subject: string; html: string; text?: string; attachments?: EmailAttachment[]; replyTo?: string };

export type EmailResult =
  | { ok: true; dev?: boolean; provider?: "resend" | "brevo" | "smtp" }
  | { ok: false; reason: "not_configured" | "provider_error"; detail?: string };

const fromAddress = () => process.env.EMAIL_FROM ?? "Yahi@rte <no-reply@yahi-arte.com>";

function splitFrom(value: string) {
  const match = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (!match) return { name: "Yahi@rte", email: value.trim() };
  return { name: match[1].replace(/^"|"$/g, "") || "Yahi@rte", email: match[2].trim() };
}

function apiConfigured() {
  return Boolean(process.env.RESEND_API_KEY || process.env.BREVO_API_KEY);
}

// Hay envío si existe una clave de Resend/Brevo o un SMTP completo guardado en el panel.
export async function emailConfigured() {
  return apiConfigured() || (await smtpReady());
}

async function sendWithResend(input: EmailInput): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "not_configured" };
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: fromAddress(), to: input.to, subject: input.subject, html: input.html, text: input.text, reply_to: input.replyTo, attachments: input.attachments?.map((file) => ({ filename: file.filename, content: file.encoding === "base64" ? file.content : Buffer.from(file.content).toString("base64") })) })
  });
  if (!response.ok) {
    const detail = await response.text();
    return { ok: false, reason: "provider_error", detail: `resend ${response.status}: ${detail.slice(0, 300)}` };
  }
  return { ok: true, provider: "resend" };
}

async function sendWithBrevo(input: EmailInput): Promise<EmailResult> {
  const apiKey = process.env.BREVO_API_KEY;
  if (!apiKey) return { ok: false, reason: "not_configured" };
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      sender: splitFrom(fromAddress()),
      to: [{ email: input.to }],
      subject: input.subject,
      htmlContent: input.html,
      textContent: input.text,
      ...(input.attachments?.length ? { attachment: input.attachments.map((file) => ({ name: file.filename, content: file.encoding === "base64" ? file.content : Buffer.from(file.content).toString("base64") })) } : {})
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    return { ok: false, reason: "provider_error", detail: `brevo ${response.status}: ${detail.slice(0, 300)}` };
  }
  return { ok: true, provider: "brevo" };
}

export async function sendEmail(input: EmailInput): Promise<EmailResult> {
  const smtp = await smtpReady();
  if (smtp) {
    const result = await sendWithSmtp(input).catch((error) => ({
      ok: false as const,
      reason: "provider_error" as const,
      detail: error instanceof Error ? error.message : "Error de SMTP"
    }));
    if (result.ok) return { ok: true, provider: "smtp" };
    if (result.reason === "provider_error") console.error("[email:smtp]", "detail" in result ? result.detail : "");
    if (!apiConfigured()) return { ok: false, reason: "provider_error", detail: "detail" in result ? result.detail : undefined };
  }

  if (!apiConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[email:dev] to=${input.to} subject=${input.subject}`);
      return { ok: true, dev: true };
    }
    console.error("[email:error] No hay SMTP en el panel ni RESEND_API_KEY/BREVO_API_KEY.");
    return { ok: false, reason: "not_configured" };
  }

  const resend = await sendWithResend(input).catch((error) => ({
    ok: false as const,
    reason: "provider_error" as const,
    detail: error instanceof Error ? error.message : "Error de Resend"
  }));
  if (resend.ok) return resend;
  if (resend.reason === "provider_error") console.error("[email:resend]", resend.detail);

  const brevo = await sendWithBrevo(input).catch((error) => ({
    ok: false as const,
    reason: "provider_error" as const,
    detail: error instanceof Error ? error.message : "Error de Brevo"
  }));
  if (brevo.ok) return brevo;
  if (brevo.reason === "provider_error") console.error("[email:brevo]", brevo.detail);

  return { ok: false, reason: "provider_error", detail: brevo.detail ?? resend.detail };
}
