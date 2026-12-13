"use client";

import { CalendarCheck, CalendarDays, ChevronLeft, ChevronRight, Clock, Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useCustomer } from "@/components/customer-provider";
import { ButtonLink } from "@/components/ui";
import { cn, formatPrice } from "@/lib/utils";
import { appointmentSchema, issuesToErrors, type FieldErrors } from "@/lib/validation";
import type { Locale } from "@/lib/i18n";

export type BookingType = { id: string; name: string; description: string; mode: "slot" | "day"; durationMin: number };
export type BookingKit = { id: string; name: string; priceUsd: number; depositUsd: number; typeId: string };
type Day = { date: string; status: "free" | "few" | "full" | "closed" | "blocked" | "past"; left: number; slots?: string[] };

const monthStart = (ymd: string) => `${ymd.slice(0, 7)}-01`;
const addMonths = (ymd: string, months: number) => {
  const date = new Date(`${ymd.slice(0, 7)}-01T12:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
};
const daysInMonth = (ymd: string) => new Date(Date.UTC(Number(ymd.slice(0, 4)), Number(ymd.slice(5, 7)), 0)).getUTCDate();

export function AppointmentBooking({ locale, types, kit, today, initialTypeId, deposit = 0 }: { locale: Locale; types: BookingType[]; kit?: BookingKit | null; today: string; initialTypeId?: string; deposit?: number }) {
  const es = locale === "es";
  const { email: accountEmail, name: accountName, authenticated } = useCustomer();
  const [typeId, setTypeId] = useState(kit?.typeId ?? initialTypeId ?? types[0]?.id ?? "");
  const [month, setMonth] = useState(monthStart(today));
  const [days, setDays] = useState<Day[]>([]);
  const [loading, setLoading] = useState(false);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [rentDays, setRentDays] = useState(1);
  const [form, setForm] = useState({ name: "", email: "", phone: "", idCard: "", notes: "" });
  const [payDeposit, setPayDeposit] = useState(false);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ code: string; token: string; status: string } | null>(null);
  const type = types.find((item) => item.id === typeId);
  const isDay = Boolean(kit) || type?.mode === "day";

  useEffect(() => {
    if (authenticated) setForm((current) => ({ ...current, email: current.email || accountEmail || "", name: current.name || accountName || "" }));
  }, [authenticated, accountEmail, accountName]);

  useEffect(() => {
    if (!typeId) return;
    const controller = new AbortController();
    setLoading(true);
    const params = new URLSearchParams({ typeId, from: month, days: String(daysInMonth(month)) });
    if (kit) params.set("kitId", kit.id);
    fetch(`/api/agenda/availability?${params}`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => setDays(Array.isArray(data.days) ? data.days : []))
      .catch(() => undefined)
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [typeId, month, kit]);

  const byDate = useMemo(() => new Map(days.map((day) => [day.date, day])), [days]);
  const selected = date ? byDate.get(date) : undefined;
  const firstWeekday = (new Date(`${month}T12:00:00Z`).getUTCDay() + 6) % 7; // lunes primero
  const monthRaw = new Intl.DateTimeFormat(es ? "es-ES" : "en-US", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}T12:00:00Z`));
  const monthLabel = monthRaw.charAt(0).toUpperCase() + monthRaw.slice(1);
  const weekdays = es ? ["L", "M", "X", "J", "V", "S", "D"] : ["M", "T", "W", "T", "F", "S", "S"];
  const canPrev = month > monthStart(today);

  function pick(day: Day | undefined) {
    if (!day || !["free", "few"].includes(day.status)) return;
    setDate(day.date);
    setTime("");
    setErrors((current) => ({ ...current, date: undefined, time: undefined }));
  }

  const set = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (sending) return;
    setFormError("");
    const payload = { typeId, kitId: kit?.id, date, time: isDay ? undefined : time, days: isDay ? rentDays : 1, ...form, deposit: Boolean(kit && deposit > 0 && payDeposit), terms, locale };
    const parsed = appointmentSchema(locale).safeParse(payload);
    const found: FieldErrors = parsed.success ? {} : issuesToErrors(parsed.error);
    if (!date) found.date = es ? "Elige un día libre en el calendario." : "Choose a free day in the calendar.";
    if (!isDay && date && !time) found.time = es ? "Elige una hora libre." : "Choose a free time.";
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      document.querySelector<HTMLElement>(`[data-field="${Object.keys(found).find((key) => found[key])}"]`)?.focus();
      return;
    }
    setSending(true);
    try {
      const response = await fetch("/api/agenda/book", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.errors) setErrors(data.errors);
        setFormError(data.message ?? (es ? "Revisa los datos marcados en rojo." : "Check the fields marked in red."));
        if (response.status === 409) { setDate(""); setTime(""); setMonth((current) => current); }
        return;
      }
      setDone(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setFormError(es ? "No pudimos enviar la reserva. Revisa tu conexión." : "We could not send the booking. Check your connection.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-lg rounded-card border border-line bg-paper p-8 text-center shadow-card dark:border-ivory/10 dark:bg-night-raised">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-mauve-soft text-primary dark:bg-mauve/20 dark:text-champagne"><CalendarCheck className="h-7 w-7" /></span>
        <h2 className="mt-5 font-serif text-2xl text-ink dark:text-ivory">{done.status === "CONFIRMED" ? (es ? "¡Cita reservada!" : "Appointment booked!") : (es ? "¡Reserva recibida!" : "Booking received!")}</h2>
        <p className="mt-2 text-sm text-muted dark:text-ivory/60">{done.status === "CONFIRMED" ? (es ? "Te enviamos la confirmación por correo con el evento para tu calendario." : "We emailed you the confirmation with a calendar event.") : (es ? "Te confirmaremos por correo en menos de 24 horas laborables. También recibirás el evento para tu calendario." : "We will confirm by email within 24 business hours.")}</p>
        <p className="mt-4 font-serif text-xl text-primary dark:text-champagne">{done.code}</p>
        <ButtonLink href={`/cita/${done.token}`} className="mt-6">{es ? "Ver o cambiar mi cita" : "View or change my booking"}</ButtonLink>
      </div>
    );
  }

  const input = "mt-1 w-full rounded-btn border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/25 dark:border-ivory/15 dark:bg-night dark:text-ivory";
  const bad = "border-error";
  const Err = ({ name }: { name: string }) => errors[name] ? <span role="alert" className="mt-1 block text-xs font-medium text-error">{errors[name]}</span> : null;

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-6">
        {!kit && types.length > 1 && (
          <section>
            <h2 className="font-serif text-xl text-ink dark:text-ivory">{es ? "1. ¿Qué necesitas?" : "1. What do you need?"}</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2" role="radiogroup" data-field="typeId" tabIndex={-1}>
              {types.map((item) => (
                <button key={item.id} type="button" role="radio" aria-checked={typeId === item.id} onClick={() => { setTypeId(item.id); setDate(""); setTime(""); }} className={cn("rounded-card border p-4 text-left transition", typeId === item.id ? "border-primary bg-mauve-soft/40 dark:bg-mauve/15" : "border-line hover:border-primary/40 dark:border-ivory/10")}>
                  <p className="font-semibold text-ink dark:text-ivory">{item.name}</p>
                  <p className="mt-1 text-xs text-muted dark:text-ivory/60">{item.description}</p>
                  <p className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary dark:text-champagne">{item.mode === "day" ? <><CalendarDays className="h-3.5 w-3.5" />{es ? "Día completo" : "Full day"}</> : <><Clock className="h-3.5 w-3.5" />{item.durationMin} min</>}</p>
                </button>
              ))}
            </div>
            <Err name="typeId" />
          </section>
        )}

        <section>
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{kit ? (es ? "1. Elige el día de recogida" : "1. Choose the pickup day") : types.length > 1 ? (es ? "2. Elige el día" : "2. Choose the day") : (es ? "1. Elige el día" : "1. Choose the day")}</h2>
          <div className="mt-3 rounded-card border border-line bg-paper p-4 shadow-card dark:border-ivory/10 dark:bg-night-raised">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => canPrev && setMonth(addMonths(month, -1))} disabled={!canPrev} aria-label={es ? "Mes anterior" : "Previous month"} className="grid h-9 w-9 place-items-center rounded-full hover:bg-clay/60 disabled:opacity-30 dark:hover:bg-ivory/10"><ChevronLeft className="h-5 w-5" /></button>
              <p className="font-serif text-lg text-ink dark:text-ivory">{monthLabel}{loading && <Loader2 className="ml-2 inline h-4 w-4 animate-spin text-muted" />}</p>
              <button type="button" onClick={() => setMonth(addMonths(month, 1))} aria-label={es ? "Mes siguiente" : "Next month"} className="grid h-9 w-9 place-items-center rounded-full hover:bg-clay/60 dark:hover:bg-ivory/10"><ChevronRight className="h-5 w-5" /></button>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase text-muted dark:text-ivory/50">{weekdays.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
            <div className="mt-1 grid grid-cols-7 gap-1" data-field="date" tabIndex={-1}>
              {Array.from({ length: firstWeekday }).map((_, index) => <span key={`pad-${index}`} />)}
              {Array.from({ length: daysInMonth(month) }).map((_, index) => {
                const ymd = `${month.slice(0, 8)}${String(index + 1).padStart(2, "0")}`;
                const day = byDate.get(ymd);
                const open = day && ["free", "few"].includes(day.status);
                const label = !day ? "" : day.status === "free" ? (es ? "libre" : "free") : day.status === "few" ? (es ? "pocas plazas" : "few left") : day.status === "full" ? (es ? "ocupado" : "booked") : day.status === "closed" ? (es ? "cerrado" : "closed") : day.status === "blocked" ? (es ? "no disponible" : "unavailable") : "";
                return (
                  <button key={ymd} type="button" disabled={!open} onClick={() => pick(day)} aria-pressed={date === ymd} aria-label={`${index + 1} ${label}`} title={label}
                    className={cn("relative grid aspect-square place-items-center rounded-field text-sm tabular-nums transition",
                      date === ymd ? "bg-primary font-semibold text-white" :
                      open ? (day!.status === "few" ? "bg-amber-50 text-ink hover:bg-primary/15 dark:bg-amber-500/10 dark:text-ivory" : "bg-mauve-soft/50 text-ink hover:bg-primary/15 dark:bg-mauve/15 dark:text-ivory") :
                      day?.status === "full" ? "text-ink/45 line-through dark:text-ivory/45" : "text-ink/35 dark:text-ivory/35")}>
                    {index + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted dark:text-ivory/55">
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-mauve-soft dark:bg-mauve/30" />{es ? "Libre" : "Free"}</span>
              <span className="inline-flex items-center gap-1"><span className="h-3 w-3 rounded bg-amber-100 dark:bg-amber-500/20" />{es ? "Pocas plazas" : "Few left"}</span>
              <span className="inline-flex items-center gap-1"><span className="text-ink/35 line-through dark:text-ivory/40">12</span>{es ? "Ocupado" : "Booked"}</span>
              <span className="inline-flex items-center gap-1"><span className="text-ink/25 dark:text-ivory/30">12</span>{es ? "Cerrado o no disponible" : "Closed"}</span>
            </div>
          </div>
          <Err name="date" />

          {date && !isDay && (
            <div className="mt-4">
              <p className="text-sm font-semibold text-ink dark:text-ivory">{es ? "Horas libres" : "Free times"}</p>
              <div className="mt-2 flex flex-wrap gap-2" data-field="time" tabIndex={-1}>
                {(selected?.slots ?? []).map((slot) => (
                  <button key={slot} type="button" aria-pressed={time === slot} onClick={() => { setTime(slot); setErrors((c) => ({ ...c, time: undefined })); }} className={cn("min-w-[4.5rem] rounded-pill border px-3 py-2 text-sm tabular-nums", time === slot ? "border-primary bg-primary text-white" : "border-line hover:border-primary dark:border-ivory/15 dark:text-ivory")}>{slot}</button>
                ))}
              </div>
              <Err name="time" />
            </div>
          )}
          {date && kit && (
            <label className="mt-4 block text-xs text-muted dark:text-ivory/60">{es ? "¿Cuántos días lo necesitas?" : "How many days?"}
              <select value={rentDays} onChange={(e) => setRentDays(Number(e.target.value))} className={cn(input, "max-w-[10rem]")}>
                {[1, 2, 3].map((n) => <option key={n} value={n}>{n} {n === 1 ? (es ? "día" : "day") : (es ? "días" : "days")}</option>)}
              </select>
            </label>
          )}
        </section>
      </div>

      <section className="h-fit rounded-card border border-line bg-paper p-5 shadow-card lg:sticky lg:top-24 dark:border-ivory/10 dark:bg-night-raised">
        <h2 className="font-serif text-xl text-ink dark:text-ivory">{es ? "Tus datos" : "Your details"}</h2>
        {kit && (
          <p className="mt-2 rounded-btn bg-mauve-soft/40 px-3 py-2 text-xs text-ink/80 dark:bg-mauve/15 dark:text-ivory/75">{kit.name}: {formatPrice(kit.priceUsd * rentDays)} {es ? "de alquiler" : "rental"}{kit.depositUsd > 0 ? ` + ${formatPrice(kit.depositUsd)} ${es ? "de depósito (se devuelve)" : "deposit (refundable)"}` : ""}. {es ? "Se paga al recoger." : "Paid at pickup."}</p>
        )}
        <div className="mt-3 grid gap-3">
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Nombre completo" : "Full name"} *<input data-field="name" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={cn(input, errors.name && bad)} aria-invalid={Boolean(errors.name) || undefined} /><Err name="name" /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Correo" : "Email"} *<input data-field="email" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} className={cn(input, errors.email && bad)} aria-invalid={Boolean(errors.email) || undefined} /><Err name="email" /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Teléfono o WhatsApp" : "Phone or WhatsApp"} *<input data-field="phone" type="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={cn(input, errors.phone && bad)} aria-invalid={Boolean(errors.phone) || undefined} /><Err name="phone" /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "Carné de identidad" : "Cuban ID card"} *<input data-field="idCard" inputMode="numeric" autoComplete="off" maxLength={11} value={form.idCard} onChange={(e) => set("idCard", e.target.value.replace(/\D/g, "").slice(0, 11))} className={cn(input, errors.idCard && bad)} aria-invalid={Boolean(errors.idCard) || undefined} /><span className="mt-1 block text-[0.75rem] text-muted/80">{es ? "11 dígitos, sin espacios." : "11 digits, no spaces."}</span><Err name="idCard" /></label>
          <label className="text-xs text-muted dark:text-ivory/60">{es ? "¿Algo que debamos saber?" : "Anything we should know?"}<textarea data-field="notes" rows={3} maxLength={500} value={form.notes} onChange={(e) => set("notes", e.target.value)} className={cn(input, errors.notes && bad)} /><Err name="notes" /></label>
          {kit && deposit > 0 && (
            <label className="flex items-start gap-2 rounded-btn border border-line px-3 py-2 text-xs text-ink/80 dark:border-ivory/15 dark:text-ivory/70"><input type="checkbox" checked={payDeposit} onChange={(e) => setPayDeposit(e.target.checked)} className="mt-0.5 h-4 w-4" /><span>{es ? `Reservar con anticipo del ${deposit} %: abonas ${formatPrice(kit.priceUsd * rentDays * deposit / 100)} ahora y el resto al recoger. Te confirmamos por WhatsApp cómo abonarlo.` : `Book with a ${deposit}% advance: pay ${formatPrice(kit.priceUsd * rentDays * deposit / 100)} now and the rest at pickup.`}</span></label>
          )}
          <label className="flex items-start gap-2 text-xs text-ink/75 dark:text-ivory/65"><input data-field="terms" type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setErrors((c) => ({ ...c, terms: undefined })); }} className="mt-0.5 h-4 w-4" />{es ? "Acepto que Yahi@rte use mis datos para gestionar la cita y me escriba por correo o WhatsApp." : "I agree that Yahi@rte uses my details to manage the booking and contact me."}</label>
          <Err name="terms" />
        </div>
        {date && (
          <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-ink dark:text-ivory"><CalendarCheck className="h-4 w-4 text-primary" />{new Intl.DateTimeFormat(es ? "es-ES" : "en-US", { dateStyle: "full", timeZone: "UTC" }).format(new Date(`${date}T12:00:00Z`))}{!isDay && time ? ` · ${time}` : ""}</p>
        )}
        {formError && <p role="alert" className="mt-3 border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">{formError}</p>}
        <button type="submit" disabled={sending} className="mt-4 flex w-full items-center justify-center gap-2 rounded-btn bg-forest px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-forest-deep disabled:opacity-60">{sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CalendarCheck className="h-4 w-4" />}{sending ? (es ? "Reservando…" : "Booking…") : (es ? "Reservar" : "Book")}</button>
        <p className="mt-2 text-center text-xs text-muted dark:text-ivory/55">{es ? "Recibirás la confirmación por correo y en tu Google Calendar." : "You'll get the confirmation by email and in your calendar."}</p>
      </section>
    </form>
  );
}
