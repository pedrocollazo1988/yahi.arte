import "server-only";

type EmailInput = { to: string; subject: string; html: string; text?: string };

export async function sendEmail({ to, subject, html, text }: EmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM ?? "Yahi@rte <no-reply@yahi-arte.com>";
  if (!apiKey) {
    console.info(`[email:dev] to=${to} subject=${subject}`);
    return { ok: true, dev: true };
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to, subject, html, text })
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("[email:error]", response.status, detail.slice(0, 300));
    return { ok: false, dev: false };
  }
  return { ok: true, dev: false };
}
