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
    return <p className={cn("flex items-center gap-2 text-sm text-champagne", compact && "text-xs")}><Check className="h-4 w-4" />{tr(ui.common.subscribed, locale)}</p>;
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor={`newsletter-${locale}-${compact ? "c" : "f"}`}>{tr(ui.common.emailPlaceholder, locale)}</label>
      <input
        id={`newsletter-${locale}-${compact ? "c" : "f"}`}
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder={tr(ui.common.emailPlaceholder, locale)}
        className={cn("w-full rounded-full border border-ivory/20 bg-ivory/10 px-5 py-3 text-sm text-ivory placeholder:text-ivory/45 focus:border-champagne focus:outline-none focus:ring-2 focus:ring-champagne/25", compact && "py-2.5 text-xs")}
      />
      <button type="submit" disabled={status === "sending"} className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-ivory px-5 py-3 text-sm font-semibold text-ink transition hover:bg-blush active:bg-orchid-soft disabled:opacity-60", compact && "py-2.5 text-xs")}>
        {status === "sending" ? tr(ui.common.sending, locale) : tr(ui.common.subscribe, locale)}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
      {status === "error" && <span className="text-xs text-coral">{tr(ui.common.error, locale)}</span>}
    </form>
  );
}
