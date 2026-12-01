"use client";

import { useActionState } from "react";
import { AlertCircle, KeyRound } from "lucide-react";
import { verifyTwoFactorAction, type ActionState } from "@/app/admin/actions";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

export function TwoFactorForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState(verifyTwoFactorAction, {} as ActionState);
  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <p className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-900/20 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {adminT(locale, "auth.invalidCode")}
        </p>
      )}
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-ink/70 dark:text-white/65">{adminT(locale, "auth.code")}</span>
        <span className="relative block">
          <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-white/35" />
          <input
            name="code"
            inputMode="text"
            autoComplete="one-time-code"
            required
            autoFocus
            placeholder="123 456"
            className="h-12 w-full rounded-xl border border-ink/12 bg-white pl-10 pr-3 font-mono text-lg tracking-[0.2em] outline-none ring-candy/25 focus:ring-4 dark:border-white/10 dark:bg-white/5"
          />
        </span>
      </label>
      <p className="text-[11px] leading-5 text-muted dark:text-white/40">{adminT(locale, "auth.twoFactorText")}</p>
      <button type="submit" disabled={pending} className="h-11 w-full rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape text-sm font-semibold text-white disabled:opacity-60">
        {pending ? adminT(locale, "common.loading") : adminT(locale, "auth.verify")}
      </button>
    </form>
  );
}
