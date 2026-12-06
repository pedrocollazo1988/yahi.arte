"use client";

import { useActionState, useEffect, useState } from "react";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { updatePasswordAction, type SecurityState } from "@/app/[locale]/cuenta/actions";
import { PasswordStrength } from "@/components/password-strength";
import { evaluatePassword } from "@/lib/password-rules";
import { cn } from "@/lib/utils";

type Locale = "es" | "en";

const copy = {
  es: {
    title: "Seguridad",
    textPassword: "Cambia tu contraseña cuando quieras. No es obligatorio rotarla cada cierto tiempo.",
    textCreate: "Aún no tienes contraseña. Crea una para entrar sin depender del código de tu correo.",
    current: "Contraseña actual",
    password: "Contraseña",
    confirm: "Repite la contraseña",
    save: "Guardar contraseña",
    saving: "Guardando…",
    ok: "Contraseña actualizada.",
    hint: "Usa una frase larga y única. Puedes pegarla desde tu gestor de contraseñas.",
    errors: {
      unauthorized: "Tu sesión caducó. Vuelve a entrar.",
      "invalid-current": "La contraseña actual no es correcta.",
      "weak-password": "Esa contraseña no cumple los requisitos.",
      "same-password": "La nueva contraseña es igual a la actual.",
      "password-mismatch": "Las contraseñas no coinciden.",
      "rate-limited": "Demasiados intentos. Espera unos minutos.",
      "no-password": "No se pudo actualizar la contraseña."
    } as Record<string, string>
  },
  en: {
    title: "Security",
    textPassword: "Change your password whenever you want. We never force periodic rotation.",
    textCreate: "You don't have a password yet. Create one to sign in without waiting for an email code.",
    current: "Current password",
    password: "Password",
    confirm: "Repeat the password",
    save: "Save password",
    saving: "Saving…",
    ok: "Password updated.",
    hint: "Use a long, unique passphrase. You can paste it from your password manager.",
    errors: {
      unauthorized: "Your session expired. Please sign in again.",
      "invalid-current": "The current password is not correct.",
      "weak-password": "That password does not meet the requirements.",
      "same-password": "The new password is the same as the current one.",
      "password-mismatch": "The passwords do not match.",
      "rate-limited": "Too many attempts. Try again in a few minutes.",
      "no-password": "The password could not be updated."
    } as Record<string, string>
  }
} as const;

const initial: SecurityState = { status: "idle" };
const inputClass =
  "w-full rounded-btn border border-line bg-paper py-3 pl-10 pr-10 text-sm text-ink outline-none transition focus:border-copper dark:border-ivory/10 dark:bg-night-raised dark:text-ivory";

export function AccountSecurity({ locale, hasPassword, email }: { locale: Locale; hasPassword: boolean; email: string }) {
  const t = copy[locale];
  const [state, action, pending] = useActionState(updatePasswordAction, initial);
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, setVisible] = useState(false);
  const evaluation = evaluatePassword(password, { email });

  useEffect(() => {
    if (state.status === "ok") {
      setCurrent("");
      setPassword("");
      setConfirm("");
    }
  }, [state.status]);

  return (
    <section className="mt-8 rounded-card border border-line bg-paper p-6 dark:border-ivory/10 dark:bg-paper/[0.03]">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-copper/10 text-mauve-deep dark:text-champagne">
          <ShieldCheck className="h-5 w-5" aria-hidden />
        </span>
        <div>
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{t.title}</h2>
          <p className="mt-1 text-sm text-muted dark:text-ivory/60">{hasPassword ? t.textPassword : t.textCreate}</p>
        </div>
      </div>

      <form action={action} className="mt-5 grid gap-4 sm:grid-cols-2">
        <input type="hidden" name="locale" value={locale} />
        {hasPassword && (
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-ink/80 dark:text-ivory/70" htmlFor="security-current">
              {t.current}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="security-current"
                name="current"
                type={visible ? "text" : "password"}
                required
                autoComplete="current-password"
                value={current}
                onChange={(event) => setCurrent(event.target.value)}
                className={cn(inputClass, "pr-4")}
              />
            </div>
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-medium text-ink/80 dark:text-ivory/70" htmlFor="security-password">
            {t.password}
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="security-password"
              name="password"
              type={visible ? "text" : "password"}
              required
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClass}
            />
            <button
              type="button"
              onClick={() => setVisible((value) => !value)}
              aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
            >
              {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-ink/80 dark:text-ivory/70" htmlFor="security-confirm">
            {t.confirm}
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="security-confirm"
              name="confirm"
              type={visible ? "text" : "password"}
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              className={cn(inputClass, "pr-4")}
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <PasswordStrength password={password} email={email} locale={locale} />
        </div>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending || !evaluation.ok || password !== confirm || (hasPassword && !current)}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition hover:brightness-110 disabled:opacity-60"
          >
            {pending ? t.saving : t.save}
          </button>
          <p className="text-[11px] text-muted dark:text-ivory/45">{t.hint}</p>
        </div>
        {state.status === "error" && state.message && (
          <p role="alert" className="sm:col-span-2 rounded-lg border border-[#A33A3A]/30 bg-[#A33A3A]/10 px-3 py-2 text-sm text-[#A33A3A] dark:text-[#E29B9B]">
            {t.errors[state.message] ?? t.errors["no-password"]}
          </p>
        )}
        {state.status === "ok" && (
          <p role="status" className="sm:col-span-2 rounded-lg border border-[#2F6B4A]/30 bg-[#2F6B4A]/10 px-3 py-2 text-sm text-[#2F6B4A] dark:text-[#7FC29B]">
            {t.ok}
          </p>
        )}
      </form>
    </section>
  );
}
