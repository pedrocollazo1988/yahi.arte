"use client";

import { useActionState, useEffect, useState } from "react";
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck } from "lucide-react";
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
    send: "Enviar código de verificación",
    sending: "Enviando…",
    save: "Confirmar y guardar",
    saving: "Guardando…",
    resend: "Reenviar código",
    cancel: "Cancelar",
    code: "Código de verificación",
    codeSent: (to: string) => `Te enviamos un código de 6 dígitos a ${to}. Escríbelo para confirmar el cambio. Caduca en 10 minutos.`,
    devCode: "Modo local, tu código es",
    ok: "Contraseña actualizada.",
    hint: "Por seguridad, te enviaremos un código a tu correo antes de guardar el cambio.",
    errors: {
      unauthorized: "Tu sesión caducó. Vuelve a entrar.",
      "invalid-code": "El código no es correcto. Revisa el correo e inténtalo otra vez.",
      expired: "El código caducó. Pide uno nuevo.",
      "not-found": "Pide un código nuevo para continuar.",
      "too-many-attempts": "Demasiados intentos con ese código. Pide uno nuevo.",
      "send-failed": "No pudimos enviar el correo. Inténtalo en unos minutos.",
      "email-not-configured": "El envío de correos no está configurado todavía. Escríbenos por WhatsApp.",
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
    send: "Send verification code",
    sending: "Sending…",
    save: "Confirm and save",
    saving: "Saving…",
    resend: "Resend code",
    cancel: "Cancel",
    code: "Verification code",
    codeSent: (to: string) => `We sent a 6-digit code to ${to}. Enter it to confirm the change. It expires in 10 minutes.`,
    devCode: "Local mode, your code is",
    ok: "Password updated.",
    hint: "For your security, we'll email you a code before saving the change.",
    errors: {
      unauthorized: "Your session expired. Please sign in again.",
      "invalid-code": "That code is not correct. Check your email and try again.",
      expired: "The code expired. Request a new one.",
      "not-found": "Request a new code to continue.",
      "too-many-attempts": "Too many attempts with that code. Request a new one.",
      "send-failed": "We couldn't send the email. Try again in a few minutes.",
      "email-not-configured": "Email sending isn't set up yet. Message us on WhatsApp.",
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
  const [code, setCode] = useState("");
  const [visible, setVisible] = useState(false);
  const evaluation = evaluatePassword(password, { email });
  const awaiting = Boolean(state.awaitingCode);
  const [maskedEmail, setMaskedEmail] = useState("");

  useEffect(() => {
    if (state.status === "ok") {
      setCurrent("");
      setPassword("");
      setConfirm("");
      setCode("");
    }
    if (state.status === "code-sent") {
      setCode("");
      if (state.maskedEmail) setMaskedEmail(state.maskedEmail);
    }
  }, [state]);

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
                readOnly={awaiting}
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
                readOnly={awaiting}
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
                readOnly={awaiting}
              onChange={(event) => setConfirm(event.target.value)}
              className={cn(inputClass, "pr-4")}
            />
          </div>
        </div>
        <div className="sm:col-span-2">
          <PasswordStrength password={password} email={email} locale={locale} />
        </div>
        {awaiting && (
          <div className="sm:col-span-2 rounded-lg border border-copper/30 bg-copper/5 p-4 dark:border-champagne/20">
            <p role="status" className="text-sm text-ink/80 dark:text-ivory/75">{t.codeSent(maskedEmail || email)}</p>
            {state.devCode && (
              <p className="mt-2 text-xs text-muted">
                {t.devCode} <strong className="font-mono">{state.devCode}</strong>
              </p>
            )}
            <label className="mb-1 mt-3 block text-sm font-medium text-ink/80 dark:text-ivory/70" htmlFor="security-code">
              {t.code}
            </label>
            <div className="relative max-w-xs">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="security-code"
                name="code"
                type="text"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="000000"
                autoFocus
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                className={cn(inputClass, "pr-4 text-center font-mono text-xl tracking-[0.5em]")}
              />
            </div>
          </div>
        )}
        <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
          {awaiting ? (
            <>
              <button
                type="submit"
                name="intent"
                value="save"
                disabled={pending || code.length !== 6}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition hover:brightness-110 disabled:opacity-60"
              >
                {pending ? t.saving : t.save}
              </button>
              <button
                type="submit"
                name="intent"
                value="send"
                formNoValidate
                disabled={pending}
                className="text-sm font-semibold text-mauve-deep underline-offset-4 hover:underline disabled:opacity-60 dark:text-champagne"
              >
                {t.resend}
              </button>
              <button
                type="submit"
                name="intent"
                value="cancel"
                formNoValidate
                disabled={pending}
                className="text-sm text-muted underline-offset-4 hover:underline disabled:opacity-60"
              >
                {t.cancel}
              </button>
            </>
          ) : (
            <>
              <button
                type="submit"
                name="intent"
                value="send"
                disabled={pending || !evaluation.ok || password !== confirm || (hasPassword && !current)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-forest px-5 py-3 text-sm font-semibold text-ivory transition hover:brightness-110 disabled:opacity-60"
              >
                {pending ? t.sending : t.send}
              </button>
              <p className="text-[11px] text-muted dark:text-ivory/45">{t.hint}</p>
            </>
          )}
        </div>
        {state.status === "error" && state.message && (
          <p role="alert" className="sm:col-span-2 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error dark:text-error-soft">
            {t.errors[state.message] ?? t.errors["no-password"]}
          </p>
        )}
        {state.status === "ok" && (
          <p role="status" className="sm:col-span-2 rounded-lg border border-success/30 bg-success/10 px-3 py-2 text-sm text-success dark:text-success-soft">
            {t.ok}
          </p>
        )}
      </form>
    </section>
  );
}
