"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarX, Loader2, RefreshCw } from "lucide-react";
import type { Locale } from "@/lib/i18n";

type Day = { date: string; status: string; slots?: string[] };

export function AppointmentManage({ locale, token, typeId, kitId, allDay, today }: { locale: Locale; token: string; typeId: string; kitId?: string | null; allDay: boolean; today: string }) {
  const es = locale === "es";
  const router = useRouter();
  const [mode, setMode] = useState<"idle" | "reschedule" | "cancel">("idle");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [slots, setSlots] = useState<string[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function check(value: string) {
    setDate(value);
    setTime("");
    setSlots(null);
    setError("");
    if (!value) return;
    setChecking(true);
    const params = new URLSearchParams({ typeId, from: value, days: "1" });
    if (kitId) params.set("kitId", kitId);
    try {
      const data = await (await fetch(`/api/agenda/availability?${params}`)).json();
      const day: Day | undefined = data.days?.[0];
      if (!day || !["free", "few"].includes(day.status)) { setError(es ? "Ese día no está libre. Prueba otro." : "That day is not free. Try another."); return; }
      setSlots(allDay ? [] : day.slots ?? []);
    } finally {
      setChecking(false);
    }
  }

  async function send(action: "cancel" | "reschedule") {
    setSending(true);
    setError("");
    try {
      const response = await fetch("/api/agenda/manage", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, action, date, time: allDay ? undefined : time, locale }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(data.message ?? (es ? "No se pudo hacer el cambio." : "The change could not be made.")); return; }
      setMessage(action === "cancel" ? (es ? "Cita cancelada. Te enviamos la confirmación por correo." : "Booking cancelled. We emailed you.") : (es ? "Listo: cambiamos la fecha y te avisamos por correo." : "Done: date changed, check your email."));
      setMode("idle");
      router.refresh();
    } finally {
      setSending(false);
    }
  }

  const input = "mt-1 w-full rounded-btn border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none focus:border-mauve dark:border-ivory/15 dark:bg-night dark:text-ivory";
  return (
    <div className="mt-6 space-y-4">
      {message && <p role="status" className="rounded-btn bg-success/10 px-3 py-2 text-sm text-success">{message}</p>}
      {error && <p role="alert" className="rounded-btn bg-error/10 px-3 py-2 text-sm text-error">{error}</p>}
      {mode === "idle" && (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setMode("reschedule")} className="btn btn-outline"><RefreshCw className="h-4 w-4" />{es ? "Cambiar fecha" : "Change date"}</button>
          <button type="button" onClick={() => setMode("cancel")} className="btn btn-outline text-error"><CalendarX className="h-4 w-4" />{es ? "Cancelar cita" : "Cancel booking"}</button>
        </div>
      )}
      {mode === "reschedule" && (
        <div className="rounded-card border border-line p-4 dark:border-ivory/10">
          <label className="text-xs text-muted">{es ? "Nueva fecha" : "New date"}<input type="date" min={today} value={date} onChange={(e) => check(e.target.value)} className={input} /></label>
          {checking && <p className="mt-2 text-xs text-muted"><Loader2 className="mr-1 inline h-3 w-3 animate-spin" />{es ? "Comprobando…" : "Checking…"}</p>}
          {slots && !allDay && (
            <div className="mt-3 flex flex-wrap gap-2">
              {slots.map((slot) => <button key={slot} type="button" onClick={() => setTime(slot)} aria-pressed={time === slot} className={`rounded-pill border px-3 py-1.5 text-sm ${time === slot ? "border-primary bg-primary text-white" : "border-line"}`}>{slot}</button>)}
            </div>
          )}
          <div className="mt-4 flex gap-2">
            <button type="button" disabled={sending || !slots || (!allDay && !time)} onClick={() => send("reschedule")} className="btn btn-primary disabled:opacity-50">{sending ? "…" : es ? "Confirmar cambio" : "Confirm change"}</button>
            <button type="button" onClick={() => setMode("idle")} className="btn btn-ghost">{es ? "Volver" : "Back"}</button>
          </div>
        </div>
      )}
      {mode === "cancel" && (
        <div className="rounded-card border border-error/30 bg-error/5 p-4">
          <p className="text-sm text-ink dark:text-ivory">{es ? "¿Seguro que quieres cancelar la cita? El hueco quedará libre para otra persona." : "Cancel this booking? The slot will be released."}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" disabled={sending} onClick={() => send("cancel")} className="btn bg-error text-white disabled:opacity-50">{sending ? "…" : es ? "Sí, cancelar" : "Yes, cancel"}</button>
            <button type="button" onClick={() => setMode("idle")} className="btn btn-ghost">{es ? "No, mantenerla" : "No, keep it"}</button>
          </div>
        </div>
      )}
    </div>
  );
}
