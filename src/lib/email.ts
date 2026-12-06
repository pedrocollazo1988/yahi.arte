import "server-only";

type EmailInput = { to: string; subject: string; html: string; text?: string };

export type EmailResult =
  | { ok: true; dev?: boolean; provider?: "resend" | "brevo" }
  | { ok: false; reason: "not_configured" | "provider_error"; detail?: string };

const fromAddress = () => process.env.EMAIL_FROM ?? "Yahi@rte <no-reply@yahi-arte.com>";

function splitFrom(value: string) {
  const match = value.match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (!match) return { name: "Yahi@rte", email: value.trim() };
  return { name: match[1].replace(/^"|"$/g, "") || "Yahi@rte", email: match[2].trim() };
}

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY || process.env.BREVO_API_KEY);
}

async function sendWithResend(input: EmailInput): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return { ok: false, reason: "not_configured" };
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: fromAddress(), to: input.to, subject: input.subject, html: input.html, text: input.text })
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
      textContent: input.text
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    return { ok: false, reason: "provider_error", detail: `brevo ${response.status}: ${detail.slice(0, 300)}` };
  }
  return { ok: true, provider: "brevo" };
}

export async function sendEmail(input: EmailInput): Promise<EmailResult> {
  if (!emailConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[email:dev] to=${input.to} subject=${input.subject}`);
      return { ok: true, dev: true };
    }
    console.error("[email:error] No hay RESEND_API_KEY ni BREVO_API_KEY configuradas.");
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
