"use client";

import { CalendarCheck, Check, ChevronLeft, ChevronRight, Send } from "lucide-react";
import { useState } from "react";
import { pick, ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Orchid } from "@/components/artwork";
import { track } from "@/lib/analytics";
import { formatPrice } from "@/lib/utils";
import { isIdCard } from "@/lib/validation";

export function EventForm({ locale, blocked = [], deposit = 0 }: { locale: Locale; blocked?: string[]; deposit?: number }) {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana" }).format(new Date());
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [stepError, setStepError] = useState("");
  const [submitError, setSubmitError] = useState(false);
  const [form, setForm] = useState({
    name: "", phone: "", email: "", idCard: "", eventType: "quince", date: "", place: "", municipality: "", guests: "",
    preferredContact: "whatsapp", theme: "", colors: "", services: [] as string[], budget: "", inspiration: "", notes: "", company: ""
  });
  const [payDeposit, setPayDeposit] = useState(false);

  const set = (key: keyof typeof form, value: string | string[]) => setForm((f) => ({ ...f, [key]: value }));
  const steps = [tr(ui.event.step1, locale), tr(ui.event.step2, locale), tr(ui.event.step3, locale), tr(ui.event.step4, locale)];
  const input = "mt-1 w-full rounded-btn border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/25 dark:border-ivory/15 dark:bg-night dark:text-ivory";

  function checkDate(value: string) {
    set("date", value);
    setAvailable(value ? value >= today && !blocked.includes(value) : null);
  }

  function toggleService(value: string) {
    set("services", form.services.includes(value) ? form.services.filter((s) => s !== value) : [...form.services, value]);
  }

  function validateStep(index: number): string | null {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
    if (index === 0) {
      if (form.name.trim().length < 2) return locale === "es" ? "Escribe tu nombre (mínimo 2 letras)." : "Enter your name (at least 2 letters).";
      if (!/^\+?\d{8,15}$/.test(form.phone.replace(/[\s()-]/g, ""))) return locale === "es" ? "Escribe un teléfono válido, por ejemplo +53 5 1234567." : "Enter a valid phone, e.g. +53 5 1234567.";
      if (!emailOk) return locale === "es" ? "Escribe un correo válido." : "Enter a valid email.";
      if (!isIdCard(form.idCard)) return locale === "es" ? "Escribe un carné de identidad válido: 11 dígitos." : "Enter a valid Cuban ID card: 11 digits.";
    }
    if (index === 1) {
      if (!form.date) return locale === "es" ? "Elige la fecha del evento." : "Choose the event date.";
      if (form.date < today) return locale === "es" ? "La fecha no puede ser anterior a hoy." : "The date cannot be in the past.";
      if (available === false) return locale === "es" ? "Esa fecha no está disponible. Elige otra." : "That date is not available. Choose another.";
      if (form.place.trim().length < 3) return locale === "es" ? "Escribe el lugar del evento." : "Enter the event location.";
    }
    return null;
  }

  function nextStep() {
    const error = validateStep(step);
    if (error) { setStepError(error); return; }
    setStepError("");
    setStep((current) => Math.min(3, current + 1));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    for (let index = 0; index < 3; index += 1) {
      const error = validateStep(index);
      if (error) { setStep(index); setStepError(error); return; }
    }
    setStepError("");
    setSubmitError(false);
    setSending(true);
    try {
      const res = await fetch("/api/event-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, deposit: deposit > 0 && payDeposit, locale }) });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (data?.error === "invalid_date") { setStep(1); setStepError(locale === "es" ? "La fecha no puede ser anterior a hoy." : "The date cannot be in the past."); return; }
        if (data?.error === "invalid_id_card") { setStep(0); setStepError(locale === "es" ? "Escribe un carné de identidad válido: 11 dígitos." : "Enter a valid Cuban ID card: 11 digits."); return; }
        if (data?.error === "invalid_phone") { setStep(0); setStepError(locale === "es" ? "Escribe un teléfono válido, por ejemplo +53 5 1234567." : "Enter a valid phone, e.g. +53 5 1234567."); return; }
      }
      if (res.ok) {
        track("generate_lead", { form: "event_page", event_type: form.eventType, value: Number(form.budget) || 0, currency: "USD" });
        setDone(true);
      }
      else setSubmitError(true);
    } catch {
      setSubmitError(true);
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-card border border-line bg-paper p-8 text-center shadow-card dark:border-ivory/10 dark:bg-night-raised">
        <Orchid className="mx-auto h-20 w-auto text-mauve/25" strokeWidth={1} />
        <span className="mx-auto mt-5 grid h-12 w-12 place-items-center rounded-full border border-forest/25 bg-sage-soft text-forest dark:border-champagne/30 dark:bg-champagne/10 dark:text-champagne"><Check className="h-6 w-6" strokeWidth={1.5} /></span>
        <h2 className="mt-4 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.event.successTitle, locale)}</h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted dark:text-ivory/60">{tr(ui.event.successText, locale)}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl rounded-card border border-line bg-paper p-6 shadow-card sm:p-8 dark:border-ivory/10 dark:bg-night-raised">
      <div className="mb-6 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold", i < step ? "bg-forest text-ivory" : i === step ? "bg-mauve-deep text-ivory" : "border border-line text-muted dark:border-ivory/20 dark:text-ivory/60")}>{i + 1}</span>
            <span className={cn("hidden text-xs font-medium sm:block", i <= step ? "text-ink dark:text-ivory" : "text-muted dark:text-ivory/55")}>{s}</span>
            {i < steps.length - 1 && <span className={cn("h-px flex-1", i < step ? "bg-forest/40" : "bg-line dark:bg-ivory/15")} />}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <label className="block text-xs text-muted dark:text-ivory/60">{tr(ui.event.name, locale)}<input required minLength={2} value={form.name} onChange={(e) => set("name", e.target.value)} className={input} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.event.phone, locale)}<input required type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.event.email, locale)}<input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{locale === "es" ? "Carné de identidad" : "Cuban ID card"}<input required inputMode="numeric" autoComplete="off" maxLength={11} value={form.idCard} onChange={(e) => set("idCard", e.target.value.replace(/\D/g, "").slice(0, 11))} className={input} /><span className="mt-1 block text-[0.75rem] text-muted/80">{locale === "es" ? "11 dígitos, sin espacios." : "11 digits, no spaces."}</span></label>
            <label className="text-xs text-muted dark:text-ivory/60">{locale === "es" ? "Contacto preferido" : "Preferred contact"}
              <select value={form.preferredContact} onChange={(e) => set("preferredContact", e.target.value)} className={input}>
                <option value="whatsapp">WhatsApp</option>
                <option value="phone">{locale === "es" ? "Llamada" : "Phone call"}</option>
                <option value="email">{locale === "es" ? "Correo" : "Email"}</option>
              </select>
            </label>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <label className="block text-xs text-muted dark:text-ivory/60">{tr(ui.event.eventType, locale)}
            <select value={form.eventType} onChange={(e) => set("eventType", e.target.value)} className={input}>
              {Object.entries(ui.event.typeOptions).map(([value, label]) => <option key={value} value={value}>{pick(label, locale)}</option>)}
            </select>
          </label>
          <label className="block text-xs text-muted dark:text-ivory/60">{tr(ui.event.date, locale)}
            <input type="date" required min={today} value={form.date} onChange={(e) => checkDate(e.target.value)} className={input} />
          </label>
          {available !== null && (
            <p className={cn("flex items-center gap-2 rounded-btn border px-3 py-2 text-xs", available ? "border-success/30 bg-success/10 text-success dark:text-success-soft" : "border-error/30 bg-error/10 text-error dark:text-error-soft")}>
              <CalendarCheck className="h-4 w-4" />{available ? tr(ui.event.available, locale) : tr(ui.event.unavailable, locale)}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.event.place, locale)}<input required minLength={3} value={form.place} onChange={(e) => set("place", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{locale === "es" ? "Municipio" : "Municipality"}<input value={form.municipality} onChange={(e) => set("municipality", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.event.guests, locale)}<input type="number" min={1} value={form.guests} onChange={(e) => set("guests", e.target.value)} className={input} /></label>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.event.theme, locale)}<input value={form.theme} onChange={(e) => set("theme", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.event.colors, locale)}<input value={form.colors} onChange={(e) => set("colors", e.target.value)} className={input} /></label>
          </div>
          <fieldset>
            <legend className="text-xs text-muted dark:text-ivory/60">{tr(ui.event.servicesWanted, locale)}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {Object.entries(ui.event.servicesOptions).map(([value, label]) => (
                <button key={value} type="button" onClick={() => toggleService(value)} className={cn("flex items-center justify-between rounded-btn border px-3 py-2.5 text-left text-sm transition", form.services.includes(value) ? "border-mauve bg-mauve-soft/40 text-ink dark:bg-mauve/15 dark:text-ivory" : "border-line text-muted hover:border-forest/30 dark:border-ivory/10 dark:text-ivory/60")}>
                  {pick(label, locale)}{form.services.includes(value) && <Check className="h-4 w-4 text-mauve-deep dark:text-champagne" />}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <label className="block text-xs text-muted dark:text-ivory/60">{tr(ui.event.budget, locale)}<input type="number" min={0} value={form.budget} onChange={(e) => set("budget", e.target.value)} className={input} /></label>
          {deposit > 0 && (
            <label className="flex items-start gap-2 rounded-btn border border-line px-3 py-2.5 text-xs text-ink/80 dark:border-ivory/15 dark:text-ivory/70"><input type="checkbox" checked={payDeposit} onChange={(e) => setPayDeposit(e.target.checked)} className="mt-0.5 h-4 w-4" /><span>{locale === "es" ? `Quiero reservar la fecha con un anticipo del ${deposit} %${Number(form.budget) > 0 ? ` (unos ${formatPrice(Number(form.budget) * deposit / 100)} sobre tu presupuesto)` : ""}. Lo calculamos sobre la propuesta final y te decimos por WhatsApp cómo abonarlo.` : `I want to hold the date with a ${deposit}% advance${Number(form.budget) > 0 ? ` (about ${formatPrice(Number(form.budget) * deposit / 100)} of your budget)` : ""}. We work it out on the final proposal.`}</span></label>
          )}
          <label className="block text-xs text-muted dark:text-ivory/60">{tr(ui.event.inspiration, locale)}<input value={form.inspiration} onChange={(e) => set("inspiration", e.target.value)} className={input} /></label>
          <label className="block text-xs text-muted dark:text-ivory/60">{tr(ui.event.notes, locale)}<textarea rows={4} value={form.notes} onChange={(e) => set("notes", e.target.value)} className={input} /></label>
          <input type="text" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => set("company", e.target.value)} className="hidden" aria-hidden />
        </div>
      )}

      {stepError && <p role="alert" className="mt-4 rounded-field border border-error/30 bg-error/10 px-3 py-2 text-xs text-error dark:text-error-soft">{stepError}</p>}
      {submitError && <p role="alert" className="mt-4 rounded-field border border-error/30 bg-error/10 px-3 py-2 text-xs text-error dark:text-error-soft">{locale === "es" ? "No pudimos enviar la solicitud. Inténtalo de nuevo." : "We could not send the request. Please try again."}</p>}
      <div className="mt-6 flex items-center justify-between gap-3">
        <button type="button" onClick={() => { setStepError(""); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0} className="inline-flex items-center gap-1 rounded-btn border border-line px-4 py-2 text-xs font-medium text-ink transition hover:border-forest/40 disabled:opacity-40 dark:border-ivory/15 dark:text-ivory"><ChevronLeft className="h-4 w-4" />{tr(ui.common.back, locale)}</button>
        {step < 3 ? (
          <button type="button" onClick={nextStep} className="inline-flex items-center gap-1 rounded-btn bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition hover:bg-forest-deep">{tr(ui.common.continue, locale)}<ChevronRight className="h-4 w-4" /></button>
        ) : (
          <button type="submit" disabled={sending} className="inline-flex items-center gap-2 rounded-btn bg-forest px-5 py-2.5 text-sm font-semibold text-ivory transition hover:bg-forest-deep disabled:opacity-60">{sending ? tr(ui.common.sending, locale) : tr(ui.event.submit, locale)}<Send className="h-4 w-4" /></button>
        )}
      </div>
    </form>
  );
}
