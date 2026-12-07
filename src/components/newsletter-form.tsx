"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function NewsletterForm({ locale, compact = false, tone = "dark" }: { locale: Locale; compact?: boolean; tone?: "dark" | "light" }) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "already" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, locale, company })
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; already?: boolean };
      if (!res.ok) {
        setStatus("error");
        setError(data.error === "email_not_configured"
          ? (locale === "es" ? "El correo no está configurado todavía. Escríbenos por WhatsApp." : "Email is not configured yet. Message us on WhatsApp.")
          : (locale === "es" ? "No pudimos enviar el correo. Inténtalo otra vez." : "We couldn't send the email. Please try again."));
        return;
      }
      setStatus(data.already ? "already" : "done");
      setEmail("");
    } catch {
      setStatus("error");
      setError(locale === "es" ? "No pudimos completar la suscripción." : "We couldn't complete the subscription.");
    }
  }

  if (status === "done" || status === "already") {
    const message = status === "already"
      ? (locale === "es" ? "Ya estabas suscrito. Gracias por seguir aquí." : "You're already subscribed. Thanks for staying with us.")
      : tr(ui.common.subscribed, locale);
    return (
      <p className={cn("flex items-center gap-2 text-sm", tone === "dark" ? "text-champagne" : "text-primary dark:text-champagne", compact && "text-xs")}>
        <Check className="h-4 w-4" />{message}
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
            : "border-forest/25 bg-paper text-ink placeholder:text-muted focus:border-mauve dark:border-ivory/25 dark:bg-transparent dark:text-ivory dark:placeholder:text-ivory/45 dark:focus:border-champagne",
          compact && "py-2.5 text-xs"
        )}
      />
      <button
        type="submit"
        disabled={status === "sending"}
        className={cn(
          "inline-flex min-h-11 items-center justify-center gap-2 rounded-pill px-5 py-3 text-sm font-semibold transition disabled:opacity-60",
          tone === "dark" ? "bg-ivory text-primary hover:bg-white" : "bg-primary text-white hover:bg-primary-dark dark:bg-ivory dark:text-primary-dark dark:hover:bg-white",
          compact && "py-2.5 text-xs"
        )}
      >
        {status === "sending" ? tr(ui.common.sending, locale) : tr(ui.common.subscribe, locale)}
        <ArrowRight className="h-4 w-4" aria-hidden />
      </button>
      <input type="text" tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} className="hidden" aria-hidden />
      {status === "error" && <span className="text-xs text-coral">{error ?? tr(ui.common.error, locale)}</span>}
    </form>
  );
}
