"use client";

import { CalendarHeart, Check, Send } from "lucide-react";
import { useState } from "react";
import { track } from "@/lib/analytics";
import type { Locale } from "@/lib/i18n";
import { Orchid } from "@/components/artwork";
import { isIdCard } from "@/lib/validation";
import { pick, ui } from "@/lib/i18n";

export function EventInquiry({ locale, title, text }: { locale: Locale; title: string; text?: string }) {
  const es = locale === "es";
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [form, setForm] = useState({ name: "", phone: "", email: "", idCard: "", eventType: "quince", date: "", place: "", guests: "", notes: "", company: "" });
  const [errorCode, setErrorCode] = useState("");
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana" }).format(new Date());
  const set = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));
  const errorText: Record<string, [string, string]> = {
    invalid_phone: ["Escribe un teléfono válido, por ejemplo +53 5 1234567.", "Enter a valid phone, e.g. +53 5 1234567."],
    invalid_id_card: ["Escribe un carné de identidad válido: 11 dígitos.", "Enter a valid Cuban ID card: 11 digits."],
    invalid_date: ["La fecha del evento no puede ser anterior a hoy.", "The event date cannot be in the past."],
    missing_fields: ["Revisa que nombre, teléfono, correo, fecha y lugar estén completos.", "Check that name, phone, email, date and location are filled in."],
    too_many_requests: ["Has enviado varias solicitudes seguidas. Espera unos minutos.", "Too many requests. Please wait a few minutes."]
  };
  const input = "mt-1 w-full rounded-btn border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/25 dark:border-ivory/15 dark:bg-night dark:text-ivory";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!/^\+?\d{8,15}$/.test(form.phone.replace(/[\s()-]/g, ""))) { setErrorCode("invalid_phone"); setStatus("error"); return; }
    if (!isIdCard(form.idCard)) { setErrorCode("invalid_id_card"); setStatus("error"); return; }
    if (form.date && form.date < today) { setErrorCode("invalid_date"); setStatus("error"); return; }
    setErrorCode("");
    setStatus("sending");
    try {
      const response = await fetch("/api/event-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, locale })
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setErrorCode(String(data?.error ?? ""));
        throw new Error("event_failed");
      }
      track("generate_lead", { form: "home_event", event_type: form.eventType });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") {
    return (
      <div className="grid min-h-[24rem] place-items-center rounded-card border border-line bg-paper p-8 text-center shadow-card dark:border-ivory/10 dark:bg-night-raised">
        <div>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-forest/25 bg-sage-soft text-forest dark:border-champagne/30 dark:bg-champagne/10 dark:text-champagne">
            <svg viewBox="0 0 24 24" className="h-8 w-8" fill="none" aria-hidden><path d="m5 12.5 4.2 4.2L19 6.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="draw-check" /></svg>
          </span>
          <h3 className="mt-4 font-serif text-2xl text-ink dark:text-ivory">{es ? "Solicitud recibida" : "Request received"}</h3>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted dark:text-ivory/60">{es ? "Te escribiremos en menos de 24 horas laborables con una propuesta pensada para tu celebración." : "We will write to you within 24 business hours with an idea made for your celebration."}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid overflow-hidden rounded-card border border-line bg-paper shadow-card lg:grid-cols-[0.9fr_1.1fr] dark:border-ivory/10 dark:bg-night-raised">
      <div className="relative overflow-hidden bg-plum p-8 text-ivory sm:p-10">
        <Orchid className="pointer-events-none absolute -bottom-14 -right-10 h-64 w-auto text-ivory/[0.07]" strokeWidth={1} />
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
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Carné de identidad (11 dígitos)" : "Cuban ID card (11 digits)"}<input required inputMode="numeric" autoComplete="off" maxLength={11} value={form.idCard} onChange={(e) => set("idCard", e.target.value.replace(/\D/g, "").slice(0, 11))} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Tipo de evento" : "Event type"}
            <select value={form.eventType} onChange={(e) => set("eventType", e.target.value)} className={input}>
              {Object.entries(ui.event.typeOptions).map(([value, label]) => <option key={value} value={value}>{pick(label, locale)}</option>)}
            </select>
          </label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Fecha" : "Date"}<input required type="date" min={today} value={form.date} onChange={(e) => set("date", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Lugar" : "Location"}<input required minLength={3} value={form.place} onChange={(e) => set("place", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Invitados" : "Guests"}<input type="number" min={1} value={form.guests} onChange={(e) => set("guests", e.target.value)} className={input} /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Cuéntanos tu idea" : "Tell us your idea"}<input value={form.notes} onChange={(e) => set("notes", e.target.value)} className={input} /></label>
        </div>
        <input type="text" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => set("company", e.target.value)} className="hidden" aria-hidden />
        {status === "error" && <p role="alert" className="mt-4 rounded-btn border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">{errorText[errorCode] ? errorText[errorCode][es ? 0 : 1] : es ? "No pudimos enviar la solicitud. Inténtalo otra vez." : "We could not send the request. Please try again."}</p>}
        <button type="submit" disabled={status === "sending"} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-btn bg-forest px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-forest-deep disabled:opacity-60">
          {status === "sending" ? (es ? "Enviando…" : "Sending…") : (es ? "Solicitar propuesta" : "Request a proposal")} <Send className="h-4 w-4" />
        </button>
        <p className="mt-3 text-center text-xs leading-relaxed text-muted dark:text-ivory/60">{es ? "Sin compromiso. Usaremos tus datos solo para responderte." : "No commitment. We only use your details to reply."}</p>
      </form>
    </div>
  );
}
