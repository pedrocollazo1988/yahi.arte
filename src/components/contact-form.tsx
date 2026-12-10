"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { ui, tr, type Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

export function ContactForm({ locale }: { locale: Locale }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const es = locale === "es";
  const messages: Record<string, string> = {
    phone: es ? "Escribe un teléfono válido, por ejemplo +53 5 1234567, o déjalo vacío." : "Enter a valid phone, e.g. +53 5 1234567, or leave it empty.",
    missing_fields: es ? "Revisa tu nombre, tu correo y que el mensaje tenga al menos 10 caracteres." : "Check your name, your email and that the message has at least 10 characters.",
    too_many_requests: es ? "Has enviado varios mensajes seguidos. Espera unos minutos." : "Too many messages. Please wait a few minutes."
  };
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formElement = e.currentTarget;
    const form = new FormData(formElement);
    const phone = String(form.get("phone") ?? "").replace(/[\s()-]/g, "");
    if (phone && !/^\+?\d{8,15}$/.test(phone)) { setMessage(messages.phone); setStatus("error"); return; }
    setMessage("");
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...Object.fromEntries(form), locale }) });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage(messages[String(data?.error ?? "")] ?? "");
      }
      setStatus(res.ok ? "done" : "error");
      if (res.ok) { track("contact_submit", { subject: String(form.get("subject") ?? "") }); formElement.reset(); }
    } catch { setStatus("error"); }
  }
  if (status === "done") return <p className="success-pop flex items-center gap-2 rounded-card bg-copper/10 p-5 text-sm text-mauve-deep dark:text-champagne"><Check className="h-5 w-5" />{tr(ui.contact.sent, locale)}</p>;
  const input = "mt-1 w-full rounded-btn border border-line bg-paper px-4 py-2.5 text-sm text-ink focus:border-copper focus:outline-none dark:border-ivory/15 dark:bg-night-raised dark:text-ivory";
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.contact.name, locale)}<input name="name" required minLength={2} className={input} /></label>
        <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.contact.email, locale)}<input name="email" type="email" required className={input} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.contact.phone, locale)}<input name="phone" type="tel" className={input} /></label>
        <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.contact.subject, locale)}<input name="subject" className={input} /></label>
      </div>
      <label className="block text-xs text-muted dark:text-ivory/60">{tr(ui.contact.message, locale)}<textarea name="message" required minLength={10} rows={5} className={input} /></label>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button type="submit" disabled={status === "sending"} className="rounded-btn bg-forest px-6 py-3 text-sm font-semibold text-ivory disabled:opacity-60">{status === "sending" ? tr(ui.common.sending, locale) : tr(ui.contact.send, locale)}</button>
      {status === "error" && <p role="alert" className="text-xs text-red-600">{message || tr(ui.common.error, locale)}</p>}
    </form>
  );
}
