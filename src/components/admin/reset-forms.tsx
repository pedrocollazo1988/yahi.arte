"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, CheckCircle2, Mail } from "lucide-react";
import { requestResetAction, resetPasswordAction, type ActionState } from "@/app/admin/actions";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

export function RequestResetForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState(requestResetAction, {} as ActionState);
  if (state.ok) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-900/20 dark:text-emerald-200">
        <CheckCircle2 className="mb-2 h-5 w-5" />
        {adminT(locale, "auth.sent")}
        <Link href="/admin/login" className="mt-3 block font-semibold underline">{adminT(locale, "auth.backToLogin")}</Link>
      </div>
    );
  }
  return (
    <form action={formAction} className="space-y-4">
      {state.error && (
        <p className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-900/20 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {adminT(locale, "common.error")}
        </p>
      )}
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-ink/70 dark:text-white/65">{adminT(locale, "auth.email")}</span>
        <span className="relative block">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-white/35" />
          <input name="email" type="email" required autoComplete="email" className="h-11 w-full rounded-xl border border-ink/12 bg-white pl-10 pr-3 text-sm outline-none ring-candy/25 focus:ring-4 dark:border-white/10 dark:bg-white/5" />
        </span>
      </label>
      <button type="submit" disabled={pending} className="h-11 w-full rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape text-sm font-semibold text-white disabled:opacity-60">
        {pending ? adminT(locale, "common.loading") : adminT(locale, "auth.sendLink")}
      </button>
    </form>
  );
}

export function ResetPasswordForm({ locale, token }: { locale: Locale; token: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, {} as ActionState);
  if (state.ok) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-900/20 dark:text-emerald-200">
        <CheckCircle2 className="mb-2 h-5 w-5" />
        {adminT(locale, "auth.resetDone")}
        <Link href="/admin/login" className="mt-3 block font-semibold underline">{adminT(locale, "auth.backToLogin")}</Link>
      </div>
    );
  }
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      {state.error && (
        <p className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-900/20 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {state.error === "passwordMismatch" ? adminT(locale, "auth.passwordMismatch") : state.error === "passwordShort" ? adminT(locale, "auth.passwordShort") : adminT(locale, "common.error")}
        </p>
      )}
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-ink/70 dark:text-white/65">{adminT(locale, "auth.newPassword")}</span>
        <input name="password" type="password" required minLength={10} autoComplete="new-password" className="h-11 w-full rounded-xl border border-ink/12 bg-white px-3 text-sm outline-none ring-candy/25 focus:ring-4 dark:border-white/10 dark:bg-white/5" />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-ink/70 dark:text-white/65">{adminT(locale, "auth.confirmPassword")}</span>
        <input name="confirm" type="password" required minLength={10} autoComplete="new-password" className="h-11 w-full rounded-xl border border-ink/12 bg-white px-3 text-sm outline-none ring-candy/25 focus:ring-4 dark:border-white/10 dark:bg-white/5" />
      </label>
      <button type="submit" disabled={pending} className="h-11 w-full rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape text-sm font-semibold text-white disabled:opacity-60">
        {pending ? adminT(locale, "common.loading") : adminT(locale, "auth.updatePassword")}
      </button>
    </form>
  );
}
