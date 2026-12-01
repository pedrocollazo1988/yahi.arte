"use client";

import { CalendarCheck, Check, ChevronLeft, ChevronRight, Send } from "lucide-react";
import { useState } from "react";
import { blockedDates } from "@/data/zones";
import { pick, ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function EventForm({ locale }: { locale: Locale }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(false);
  const [sending, setSending] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);
  const [form, setForm] = useState({
    name: "", phone: "", email: "", eventType: "boda", date: "", place: "", guests: "",
    theme: "", colors: "", services: [] as string[], budget: "", inspiration: "", notes: "", company: ""
  });

  const set = (key: keyof typeof form, value: string | string[]) => setForm((f) => ({ ...f, [key]: value }));
  const steps = [tr(ui.event.step1, locale), tr(ui.event.step2, locale), tr(ui.event.step3, locale), tr(ui.event.step4, locale)];
  const input = "mt-1 w-full rounded-xl border border-ink/15 bg-white px-4 py-2.5 text-sm text-ink focus:border-candy focus:outline-none dark:border-white/15 dark:bg-[#1a1a1a] dark:text-white";

  function checkDate(value: string) {
    set("date", value);
    if (value) setAvailable(!blockedDates.includes(value));
  }

  function toggleService(value: string) {
    set("services", form.services.includes(value) ? form.services.filter((s) => s !== value) : [...form.services, value]);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch("/api/event-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, locale }) });
      if (res.ok) setDone(true);
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-candy/30 bg-white p-8 text-center dark:bg-[#171717]">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-champagne/15 text-candy"><Check className="h-7 w-7" /></span>
        <h2 className="mt-4 font-serif text-2xl text-ink dark:text-white">{tr(ui.event.successTitle, locale)}</h2>
        <p className="mt-2 text-sm text-muted dark:text-white/60">{tr(ui.event.successText, locale)}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mx-auto max-w-2xl rounded-3xl border border-ink/8 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#171717]">
      <div className="mb-6 flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <span className={cn("grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold", i <= step ? "bg-gradient-to-r from-candy to-grape text-white" : "bg-ink/5 text-muted dark:bg-white/10 dark:text-white/40")}>{i + 1}</span>
            <span className={cn("hidden text-[11px] font-medium sm:block", i <= step ? "text-ink dark:text-white" : "text-muted dark:text-white/40")}>{s}</span>
            {i < steps.length - 1 && <span className={cn("h-px flex-1", i < step ? "bg-champagne" : "bg-ink/10 dark:bg-white/10")} />}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <label className="block text-xs text-muted dark:text-white/60">{tr(ui.event.name, locale)}<input required value={form.name} onChange={(e) => set("name", e.target.value)} className={input} /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-white/60">{tr(ui.event.phone, locale)}<input required value={form.phone} onChange={(e) => set("phone", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-white/60">{tr(ui.event.email, locale)}<input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className={input} /></label>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <label className="block text-xs text-muted dark:text-white/60">{tr(ui.event.eventType, locale)}
            <select value={form.eventType} onChange={(e) => set("eventType", e.target.value)} className={input}>
              {Object.entries(ui.event.typeOptions).map(([value, label]) => <option key={value} value={value}>{pick(label, locale)}</option>)}
            </select>
          </label>
          <label className="block text-xs text-muted dark:text-white/60">{tr(ui.event.date, locale)}
            <input type="date" required value={form.date} onChange={(e) => checkDate(e.target.value)} className={input} />
          </label>
          {available !== null && (
            <p className={cn("flex items-center gap-2 rounded-xl px-3 py-2 text-xs", available ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300" : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300")}>
              <CalendarCheck className="h-4 w-4" />{available ? tr(ui.event.available, locale) : tr(ui.event.unavailable, locale)}
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-white/60">{tr(ui.event.place, locale)}<input required value={form.place} onChange={(e) => set("place", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-white/60">{tr(ui.event.guests, locale)}<input type="number" min={1} value={form.guests} onChange={(e) => set("guests", e.target.value)} className={input} /></label>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-white/60">{tr(ui.event.theme, locale)}<input value={form.theme} onChange={(e) => set("theme", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-white/60">{tr(ui.event.colors, locale)}<input value={form.colors} onChange={(e) => set("colors", e.target.value)} className={input} /></label>
          </div>
          <fieldset>
            <legend className="text-xs text-muted dark:text-white/60">{tr(ui.event.servicesWanted, locale)}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {Object.entries(ui.event.servicesOptions).map(([value, label]) => (
                <button key={value} type="button" onClick={() => toggleService(value)} className={cn("flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm", form.services.includes(value) ? "border-candy bg-champagne/10 text-ink dark:text-white" : "border-ink/10 text-ink/70 dark:border-white/10 dark:text-white/60")}>
                  {pick(label, locale)}{form.services.includes(value) && <Check className="h-4 w-4 text-candy" />}
                </button>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <label className="block text-xs text-muted dark:text-white/60">{tr(ui.event.budget, locale)}<input type="number" min={0} value={form.budget} onChange={(e) => set("budget", e.target.value)} className={input} /></label>
          <label className="block text-xs text-muted dark:text-white/60">{tr(ui.event.inspiration, locale)}<input value={form.inspiration} onChange={(e) => set("inspiration", e.target.value)} className={input} /></label>
          <label className="block text-xs text-muted dark:text-white/60">{tr(ui.event.notes, locale)}<textarea rows={4} value={form.notes} onChange={(e) => set("notes", e.target.value)} className={input} /></label>
          <input type="text" tabIndex={-1} autoComplete="off" value={form.company} onChange={(e) => set("company", e.target.value)} className="hidden" aria-hidden />
        </div>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        <button type="button" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-4 py-2 text-xs font-medium text-ink disabled:opacity-40 dark:border-white/15 dark:text-white"><ChevronLeft className="h-4 w-4" />{tr(ui.common.back, locale)}</button>
        {step < 3 ? (
          <button type="button" onClick={() => setStep((s) => Math.min(3, s + 1))} className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-5 py-2.5 text-sm font-semibold text-white">{tr(ui.common.continue, locale)}<ChevronRight className="h-4 w-4" /></button>
        ) : (
          <button type="submit" disabled={sending} className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{sending ? tr(ui.common.sending, locale) : tr(ui.event.submit, locale)}<Send className="h-4 w-4" /></button>
        )}
      </div>
    </form>
  );
}
