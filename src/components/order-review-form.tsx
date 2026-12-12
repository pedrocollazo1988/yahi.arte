"use client";

import { Star } from "lucide-react";
import { useState } from "react";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Valoración de un pedido entregado (solo cuentas reales; el equipo la aprueba antes de publicarla). */
export function OrderReviewForm({ orderId, locale }: { orderId: string; locale: Locale }) {
  const es = locale === "es";
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [quote, setQuote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  if (state === "done") {
    return <p className="mt-3 text-xs font-medium text-success">{es ? "Gracias por tu valoración. La publicaremos tras revisarla." : "Thanks for your review. We will publish it after checking it."}</p>;
  }
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-primary/30 px-3.5 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary/5 dark:text-champagne">
        <Star className="h-3.5 w-3.5" aria-hidden /> {es ? "Valorar este pedido" : "Review this order"}
      </button>
    );
  }

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!rating) return setError(es ? "Elige de 1 a 5 estrellas." : "Choose 1 to 5 stars.");
    if (quote.trim().length < 10) return setError(es ? "Cuéntanos un poco más (mínimo 10 caracteres)." : "Tell us a bit more (at least 10 characters).");
    setError("");
    setState("sending");
    const response = await fetch("/api/customer/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ orderId, rating, quote }) }).catch(() => null);
    if (response?.ok) return setState("done");
    const data = (await response?.json().catch(() => null)) as { error?: string } | null;
    setState("error");
    setError(
      data?.error === "duplicate" ? (es ? "Ya valoraste este pedido." : "You already reviewed this order.")
        : data?.error === "not-delivered" ? (es ? "Podrás valorarlo cuando esté entregado." : "You can review it once it is delivered.")
        : (es ? "No se pudo enviar. Inténtalo de nuevo." : "Could not send. Try again.")
    );
  }

  return (
    <form onSubmit={send} className="mt-3 space-y-3 rounded-field border border-line bg-sand/40 p-3 dark:border-ivory/10 dark:bg-ivory/5">
      <fieldset>
        <legend className="text-xs font-semibold text-ink dark:text-ivory">{es ? "¿Qué tal tu pedido?" : "How was your order?"}</legend>
        <div className="mt-1.5 flex gap-1" role="radiogroup" aria-label={es ? "Estrellas" : "Stars"}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button key={value} type="button" role="radio" aria-checked={rating === value} aria-label={`${value}`} onClick={() => setRating(value)} className="p-0.5">
              <Star className={cn("h-6 w-6 transition", value <= rating ? "fill-champagne-deep text-champagne-deep" : "text-ink/25 dark:text-ivory/30")} />
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block text-xs text-muted dark:text-ivory/60">
        {es ? "Tu opinión (se publica con tu nombre y la inicial del apellido)" : "Your review (published with your first name and last initial)"}
        <textarea value={quote} onChange={(e) => setQuote(e.target.value)} rows={3} maxLength={1000} className="mt-1 w-full rounded-btn border border-line bg-paper px-3 py-2 text-sm text-ink outline-none focus:border-mauve dark:border-ivory/15 dark:bg-night dark:text-ivory" />
      </label>
      {error && <p role="alert" className="text-xs font-medium text-error">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={state === "sending"} className="rounded-btn bg-forest px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-forest-deep disabled:opacity-60">{state === "sending" ? (es ? "Enviando…" : "Sending…") : (es ? "Enviar valoración" : "Send review")}</button>
        <button type="button" onClick={() => setOpen(false)} className="rounded-btn px-3 py-2 text-xs text-muted hover:text-ink dark:text-ivory/60">{es ? "Cancelar" : "Cancel"}</button>
      </div>
    </form>
  );
}
