"use client";

import { CalendarHeart, Check, Send } from "lucide-react";
import { useState } from "react";
import { track } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n";

export function EventInquiry({ locale, title, text }: { locale: Locale; title: string; text?: string }) {
  const es = locale === "es";
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [form, setForm] = useState({ name: "", phone: "", email: "", eventType: "boda", date: "", place: "", guests: "", notes: "", company: "" });
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const input = "mt-1 w-full rounded-xl border border-line bg-paper px-4 py-2.5 text-sm text-ink transition focus:border-orchid focus:outline-none focus:ring-2 focus:ring-orchid/15 dark:border-ivory/15 dark:bg-night-raised dark:text-ivory";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setStatus("sending");
    try {
      const response = await fetch("/api/event-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, locale })
      });
      if (!response.ok) throw new Error("event_failed");
      track("generate_lead", { form: "home_event", event_type: form.eventType });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="grid min-h-[24rem] place-items-center rounded-[2rem] border border-champagne/35 bg-paper p-8 text-center dark:border-ivory/10 dark:bg-night-raised">
        <div>
          <span className="success-pop mx-auto grid h-16 w-16 place-items-center rounded-full bg-sage/15 text-sage">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden><path d="m5 12.5 4.2 4.2L19 6.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="draw-check" /></svg>
          </span>
          <h3 className="mt-4 font-serif text-2xl text-ink dark:text-ivory">{es ? "Solicitud recibida" : "Request received"}</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted dark:text-ivory/60">{es ? "Te escribiremos en menos de 24 horas laborables con una propuesta pensada para tu celebración." : "We will write to you within 24 business hours with an idea made for your celebration."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid overflow-hidden rounded-[2rem] border border-champagne/35 bg-paper shadow-soft lg:grid-cols-[0.9fr_1.1fr] dark:border-ivory/10 dark:bg-night-raised">
      <div className="relative overflow-hidden bg-ink p-8 text-ivory sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-orchid/30 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-champagne/20 blur-3xl" aria-hidden />
        <div className="relative">
          <span className="eyebrow text-champagne">{es ? "Hablemos de tu evento" : "Let's talk about your event"}</span>
          <h2 className="mt-3 font-serif text-3xl leading-[1.02] sm:text-4xl">{title}</h2>
          {text && <p className="mt-3 max-w-sm text-sm leading-relaxed text-ivory/65">{text}</p>}
          <ul className="mt-8 space-y-3 text-sm text-ivory/70">
            {[es ? "Propuesta personalizada sin compromiso" : "A tailored proposal with no commitment", es ? "Fechas y disponibilidad confirmadas" : "Dates and availability confirmed", es ? "Montaje cuidado de principio a fin" : "Careful styling from start to finish"].map((item) => (
              <li key={item} className="flex items-start gap-2.5"><Check className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />{item}</li>
            ))}
          </ul>
          <CalendarHeart className="mt-10 h-12 w-12 text-champagne/70" strokeWidth={1} aria-hidden />
        </div>
      </div>

      <form onSubmit={submit} className="p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Nombre" : "Name"}<input required minLength={2} value={form.name} onChange={(e) => set("name", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Teléfono" : "Phone"}<input required type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Correo" : "Email"}<input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Tipo de evento" : "Event type"}
            <select value={form.eventType} onChange={(e) => set("eventType", e.target.value)} className={input}>
              <option value="boda">{es ? "Boda" : "Wedding"}</option><option value="quince">{es ? "Quinceañero" : "Quinceañera"}</option><option value="cumple">{es ? "Cumpleaños" : "Birthday"}</option><option value="empresa">{es ? "Evento de empresa" : "Corporate event"}</option>
            </select>
          </label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Fecha" : "Date"}<input required type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Lugar" : "Location"}<input required minLength={3} value={form.place} onChange={(e) => set("place", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Invitados" : "Guests"}<input type="number" min={1} value={form.guests} onChange={(e) => set("guests", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Cuéntanos tu idea" : "Tell us your idea"}<input value={form.notes} onChange={(e) => set("notes", e.target.value)} className={input} /></label>
        </div>
        <input type="text" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => set("company", e.target.value)} className="hidden" aria-hidden />
        {status === "error" && <p role="alert" className="mt-4 rounded-xl bg-coral/10 px-3 py-2 text-xs text-coral">{es ? "No pudimos enviar la solicitud. Inténtalo otra vez." : "We could not send the request. Please try again."}</p>}
        <button type="submit" disabled={status === "sending"} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-orchid px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-orchid-hover disabled:opacity-60 dark:bg-ivory dark:text-ink">
          {status === "sending" ? (es ? "Enviando…" : "Sending…") : (es ? "Solicitar propuesta" : "Request a proposal")} <Send className="h-4 w-4" />
        </button>
        <p className="mt-3 text-center text-[10px] leading-relaxed text-muted dark:text-ivory/45">{es ? "Sin compromiso. Usaremos tus datos solo para responderte." : "No commitment. We only use your details to reply."}</p>
      </form>
    </div>
  );
}
