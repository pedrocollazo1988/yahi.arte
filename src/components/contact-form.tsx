"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { ui, tr, type Locale } from "@/lib/i18n";

export function ContactForm({ locale }: { locale: Locale }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)) });
      setStatus(res.ok ? "done" : "error");
      if (res.ok) e.currentTarget.reset();
    } catch { setStatus("error"); }
  }
  if (status === "done") return <p className="flex items-center gap-2 rounded-2xl bg-champagne/10 p-5 text-sm text-candy"><Check className="h-5 w-5" />{tr(ui.contact.sent, locale)}</p>;
  const input = "mt-1 w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm text-ink focus:border-candy focus:outline-none dark:border-white/15 dark:bg-[#1a1a1a] dark:text-white";
  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs text-muted dark:text-white/60">{tr(ui.contact.name, locale)}<input name="name" required className={input} /></label>
        <label className="text-xs text-muted dark:text-white/60">{tr(ui.contact.email, locale)}<input name="email" type="email" required className={input} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs text-muted dark:text-white/60">{tr(ui.contact.phone, locale)}<input name="phone" className={input} /></label>
        <label className="text-xs text-muted dark:text-white/60">{tr(ui.contact.subject, locale)}<input name="subject" className={input} /></label>
      </div>
      <label className="block text-xs text-muted dark:text-white/60">{tr(ui.contact.message, locale)}<textarea name="message" required rows={5} className={input} /></label>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <button type="submit" disabled={status === "sending"} className="rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{status === "sending" ? tr(ui.common.sending, locale) : tr(ui.contact.send, locale)}</button>
      {status === "error" && <p className="text-xs text-red-600">{tr(ui.common.error, locale)}</p>}
    </form>
  );
}
