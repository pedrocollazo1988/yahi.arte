"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function NewsletterForm({ locale, compact = false, tone = "dark" }: { locale: Locale; compact?: boolean; tone?: "dark" | "light" }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, company })
      });
      setStatus(res.ok ? "done" : "error");
      if (res.ok) setEmail("");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <p className={cn("flex items-center gap-2 text-sm", tone === "dark" ? "text-champagne" : "text-primary", compact && "text-xs")}>
        <Check className="h-4 w-4" />{tr(ui.common.subscribed, locale)}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-2 sm:flex-row">
      <label className="sr-only" htmlFor={`newsletter-${locale}-${compact ? "c" : "f"}`}>{tr(ui.common.emailPlaceholder, locale)}</label>
      <input
        id={`newsletter-${locale}-${compact ? "c" : "f"}`}
        type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder={tr(ui.common.emailPlaceholder, locale)}
        className={cn(
          "w-full border px-4 py-3 text-sm focus:outline-none",
          tone === "dark"
            ? "border-ivory/25 bg-transparent text-ivory placeholder:text-ivory/45 focus:border-champagne"
            : "border-forest/25 bg-paper text-ink placeholder:text-muted focus:border-mauve",
          compact && "py-2.5 text-xs"
        )}
      />
      <button
        type="submit"
        disabled={status === "sending"}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-2 rounded-pill px-5 py-3 text-sm font-semibold transition disabled:opacity-60",
          tone === "dark" ? "bg-ivory text-primary hover:bg-white" : "bg-primary text-white hover:bg-primary-dark",
          compact && "py-2.5 text-xs"
        )}
      >
        {status === "sending" ? tr(ui.common.sending, locale) : tr(ui.common.subscribe, locale)}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
      <input type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} className="hidden" aria-hidden />
      {status === "error" && <span className="text-xs text-coral">{tr(ui.common.error, locale)}</span>}
    </form>
  );
}
