"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { saveSettingsAction, type ActionState } from "@/app/admin/actions";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

export function SettingsForm({
  locale,
  business,
  rate
}: {
  locale: Locale;
  business: { name?: string; email?: string; phone?: string; phone2?: string; address?: string };
  rate: number;
}) {
  const [state, formAction, pending] = useActionState(saveSettingsAction, {} as ActionState);
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      {state.ok && <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 sm:col-span-2 dark:border-emerald-500/20 dark:bg-emerald-900/20 dark:text-emerald-200"><CheckCircle2 className="h-4 w-4" /> {adminT(locale, "common.saved")}</p>}
      {state.error && <p className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2 dark:border-red-500/20 dark:bg-red-900/20 dark:text-red-200"><AlertCircle className="h-4 w-4" /> {adminT(locale, "common.error")}</p>}
      <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
        {locale === "es" ? "Nombre del negocio" : "Business name"}
        <input name="businessName" required defaultValue={business.name ?? "Yahi@rte Decoración & Eventos"} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      </label>
      <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
        {adminT(locale, "auth.email")}
        <input name="businessEmail" type="email" required defaultValue={business.email ?? "yahiarte02@gmail.com"} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      </label>
      <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
        {locale === "es" ? "Teléfono / WhatsApp" : "Phone / WhatsApp"}
        <input name="businessPhone" required defaultValue={business.phone ?? "+53 5 3221563"} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      </label>
      <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
        {locale === "es" ? "Otro teléfono (opcional)" : "Second phone (optional)"}
        <input name="businessPhone2" defaultValue={business.phone2 ?? "+53 5 8854794"} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      </label>
      <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
        {locale === "es" ? "Dirección" : "Address"}
        <input name="businessAddress" required defaultValue={business.address ?? "Artemisa, Cuba"} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      </label>
      <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
        {adminT(locale, "settings.exchangeRate")}
        <input name="rate" type="number" min="1" step="0.01" required defaultValue={rate} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={pending} className="h-10 rounded-full bg-copper-solid px-5 text-xs font-semibold text-white disabled:opacity-60">
          {pending ? adminT(locale, "common.saving") : adminT(locale, "common.save")}
        </button>
      </div>
    </form>
  );
}
