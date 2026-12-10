"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { ActionState } from "@/app/admin/actions";
import { saveNumberingAction } from "@/app/admin/tienda-actions";

const field = "mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5";
const label = "block text-xs font-semibold text-ink/65 dark:text-white/55";

export function NumberingForm({ prefix, digits, next, year, last, canEdit }: { prefix: string; digits: number; next: number; year: number; last: number; canEdit: boolean }) {
  const [state, action, pending] = useActionState(saveNumberingAction, {} as ActionState);
  const sample = `${prefix ? `${prefix}-` : ""}${year}-${String(next).padStart(digits, "0")}`;
  return (
    <form action={action} className="grid gap-4 sm:grid-cols-3">
      {state.ok && <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 sm:col-span-3 dark:border-emerald-500/20 dark:bg-emerald-900/20 dark:text-emerald-200"><CheckCircle2 className="h-4 w-4 shrink-0" /> {state.message}</p>}
      {state.error && <p role="alert" className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-3 dark:border-red-500/20 dark:bg-red-900/20 dark:text-red-200"><AlertCircle className="h-4 w-4 shrink-0" /> {state.message ?? "Revisa los datos."}</p>}
      <label className={label}>Prefijo
        <input name="prefix" defaultValue={prefix} maxLength={6} pattern="[A-Za-z0-9]*" title="Solo letras y números" disabled={!canEdit} className={field} />
      </label>
      <label className={label}>Cifras
        <input name="digits" type="number" min={3} max={8} defaultValue={digits} disabled={!canEdit} className={field} />
      </label>
      <label className={label}>Siguiente número
        <input name="next" type="number" min={last + 1} defaultValue={next} disabled={!canEdit} className={field} />
      </label>
      <p className="text-xs text-muted sm:col-span-3 dark:text-white/55">
        Próximo pedido: <strong className="font-semibold text-ink dark:text-white">{sample}</strong>. Último usado en {year}: {last || "ninguno"}. La serie vuelve a 1 el 1 de enero (hora de Cuba) y los cancelados conservan su número.
      </p>
      {canEdit ? (
        <div className="sm:col-span-3"><button type="submit" disabled={pending} className="inline-flex h-10 items-center rounded-xl bg-copper-solid px-4 text-sm font-semibold text-white disabled:opacity-60">{pending ? "Guardando…" : "Guardar"}</button></div>
      ) : (
        <p className="text-xs text-muted sm:col-span-3 dark:text-white/50">Solo la propietaria o administración pueden cambiarla.</p>
      )}
    </form>
  );
}
