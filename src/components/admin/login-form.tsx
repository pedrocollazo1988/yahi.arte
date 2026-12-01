"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { loginAction, type ActionState } from "@/app/admin/actions";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

const initial: ActionState = {};

export function LoginForm({
  locale,
  reason,
  demo
}: {
  locale: Locale;
  reason?: string;
  demo?: { email: string; password: string } | null;
}) {
  const [state, formAction, pending] = useActionState(loginAction, initial);
  const error = state.error
    ? state.error === "locked"
      ? adminT(locale, "auth.locked")
      : state.error === "inactive"
        ? adminT(locale, "auth.inactive")
        : adminT(locale, "auth.invalid")
    : null;

  return (
    <form action={formAction} className="space-y-4">
      {reason === "idle" && (
        <p className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/20 dark:bg-amber-900/20 dark:text-amber-200">
          {locale === "es" ? "Cerramos la sesión por inactividad. Vuelve a entrar." : "We closed your session due to inactivity. Sign in again."}
        </p>
      )}
      {reason === "loggedOut" && (
        <p className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-900/20 dark:text-emerald-200">
          {adminT(locale, "auth.loggedOut")}
        </p>
      )}
      {error && (
        <p className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-500/20 dark:bg-red-900/20 dark:text-red-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
        </p>
      )}

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-ink/70 dark:text-white/65">{adminT(locale, "auth.email")}</span>
        <span className="relative block">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-white/35" />
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="tu@correo.com"
            className="h-11 w-full rounded-xl border border-ink/12 bg-white pl-10 pr-3 text-sm outline-none ring-candy/25 placeholder:text-muted focus:ring-4 dark:border-white/10 dark:bg-white/5 dark:placeholder:text-white/30"
          />
        </span>
      </label>

      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold text-ink/70 dark:text-white/65">{adminT(locale, "auth.password")}</span>
        <span className="relative block">
          <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-white/35" />
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="••••••••••"
            className="h-11 w-full rounded-xl border border-ink/12 bg-white pl-10 pr-3 text-sm outline-none ring-candy/25 placeholder:text-muted focus:ring-4 dark:border-white/10 dark:bg-white/5 dark:placeholder:text-white/30"
          />
        </span>
      </label>

      <div className="flex items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-xs text-ink/65 dark:text-white/55">
          <input name="remember" type="checkbox" className="h-4 w-4 rounded border-ink/20 text-candy focus:ring-candy/30 dark:border-white/20 dark:bg-white/5" />
          {adminT(locale, "auth.remember")}
        </label>
        <Link href="/admin/recuperar" className="text-xs font-semibold text-candy hover:underline">{adminT(locale, "auth.forgot")}</Link>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape text-sm font-semibold text-white shadow-lg shadow-candy/20 transition hover:brightness-105 disabled:opacity-60"
      >
        {pending ? adminT(locale, "auth.signingIn") : adminT(locale, "auth.signIn")}
        {!pending && <ArrowRight className="h-4 w-4" />}
      </button>

      {demo && (
        <div className="rounded-2xl border border-dashed border-ink/15 bg-ivory/70 px-4 py-3 text-[11px] text-muted dark:border-white/10 dark:bg-white/5 dark:text-white/45">
          <p className="font-semibold text-ink/60 dark:text-white/60">{locale === "es" ? "Acceso de demostración" : "Demo access"}</p>
          <p className="mt-1 font-mono">{demo.email}</p>
          <p className="font-mono">{demo.password}</p>
        </div>
      )}
    </form>
  );
}
