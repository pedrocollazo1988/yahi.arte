"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, KeyRound, ShieldOff } from "lucide-react";
import { enableTwoFactorAction, disableTwoFactorAction, changePasswordAction, type ActionState } from "@/app/admin/actions";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

export function EnableTwoFactorForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState(enableTwoFactorAction, {} as ActionState);
  if (state.ok && state.codes) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 dark:border-emerald-500/20 dark:bg-emerald-900/20">
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200"><CheckCircle2 className="h-4 w-4" /> 2FA {adminT(locale, "profile.twoFactorOn").toLowerCase()}</p>
        <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-200/70">{adminT(locale, "profile.recoveryWarning")}</p>
        <div className="mt-3 grid grid-cols-2 gap-1.5 font-mono text-xs text-emerald-900 dark:text-emerald-100">
          {state.codes.map((code) => <span key={code} className="rounded-lg bg-white/70 px-2 py-1 text-center dark:bg-black/20">{code}</span>)}
        </div>
      </div>
    );
  }
  return (
    <form action={formAction} className="mt-3 flex flex-col gap-2 sm:flex-row">
      {state.error && <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-300"><AlertCircle className="h-3.5 w-3.5" /> {adminT(locale, "auth.invalidCode")}</p>}
      <input name="code" required placeholder="123456" className="h-10 flex-1 rounded-xl border border-ink/10 bg-ivory/70 px-3 font-mono text-sm tracking-widest dark:border-white/10 dark:bg-white/5" />
      <button type="submit" disabled={pending} className="h-10 rounded-full bg-gradient-to-r from-candy to-grape px-4 text-xs font-semibold text-white disabled:opacity-60">{adminT(locale, "profile.enable")}</button>
    </form>
  );
}

export function DisableTwoFactorForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState(disableTwoFactorAction, {} as ActionState);
  return (
    <form action={formAction} className="mt-3 flex flex-col gap-2 sm:flex-row">
      {state.error && <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-300"><AlertCircle className="h-3.5 w-3.5" /> {adminT(locale, "common.error")}</p>}
      <input name="password" type="password" required placeholder={adminT(locale, "auth.password")} className="h-10 flex-1 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      <button type="submit" disabled={pending} className="flex h-10 items-center gap-2 rounded-full border border-red-200 px-4 text-xs font-semibold text-red-600 disabled:opacity-60 dark:border-red-500/30 dark:text-red-300"><ShieldOff className="h-3.5 w-3.5" /> {adminT(locale, "profile.disable")}</button>
    </form>
  );
}

export function ChangePasswordForm({ locale }: { locale: Locale }) {
  const [state, formAction, pending] = useActionState(changePasswordAction, {} as ActionState);
  return (
    <form action={formAction} className="mt-3 space-y-2">
      {state.ok && <p className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-300"><CheckCircle2 className="h-3.5 w-3.5" /> {adminT(locale, "common.updated")}</p>}
      {state.error && <p className="flex items-center gap-1 text-xs text-red-600 dark:text-red-300"><AlertCircle className="h-3.5 w-3.5" /> {state.error === "passwordMismatch" ? adminT(locale, "auth.passwordMismatch") : state.error === "passwordShort" ? adminT(locale, "auth.passwordShort") : adminT(locale, "common.error")}</p>}
      <input name="current" type="password" required placeholder={locale === "es" ? "Contraseña actual" : "Current password"} className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      <input name="next" type="password" required minLength={10} placeholder={adminT(locale, "auth.newPassword")} className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      <input name="confirm" type="password" required minLength={10} placeholder={adminT(locale, "auth.confirmPassword")} className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
      <button type="submit" disabled={pending} className="flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-candy to-grape px-4 text-xs font-semibold text-white disabled:opacity-60"><KeyRound className="h-3.5 w-3.5" /> {adminT(locale, "auth.updatePassword")}</button>
    </form>
  );
}
