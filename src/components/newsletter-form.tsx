"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function NewsletterForm({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale })
      });
      setStatus(res.ok ? "done" : "error");
      if (res.ok) setEmail("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return <p className={cn("flex items-center gap-2 text-sm text-candy", compact && "text-xs")}><Check className="h-4 w-4" />{tr(ui.common.subscribed, locale)}</p>;
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor={`newsletter-${locale}-${compact ? "c" : "f"}`}>{tr(ui.common.emailPlaceholder, locale)}</label>
      <input
        id={`newsletter-${locale}-${compact ? "c" : "f"}`}
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder={tr(ui.common.emailPlaceholder, locale)}
        className={cn("w-full rounded-full border border-ink/15 bg-white/70 px-5 py-3 text-sm text-ink placeholder:text-muted focus:border-candy focus:outline-none focus:ring-2 focus:ring-champagne/20 dark:border-white/15 dark:bg-white/5 dark:text-white", compact && "py-2.5 text-xs")}
      />
      <button type="submit" disabled={status === "sending"} className={cn("inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60", compact && "py-2.5 text-xs")}>
        {status === "sending" ? tr(ui.common.sending, locale) : tr(ui.common.subscribe, locale)}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
      {status === "error" && <span className="text-xs text-red-600">{tr(ui.common.error, locale)}</span>}
    </form>
  );
}
