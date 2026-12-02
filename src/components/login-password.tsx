"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { ArrowRight, Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import {
  passwordFlowAction,
  passwordResetAction,
  type PasswordFlowState,
  type ResetFlowState
} from "@/app/[locale]/entrar/actions";
import { PasswordStrength } from "@/components/password-strength";
import { evaluatePassword } from "@/lib/password-rules";
import { cn } from "@/lib/utils";

type Locale = "es" | "en";

const copy = {
  es: {
    credentialTitle: "Entra con tu contraseña",
    credentialLead: "Usa tu correo y contraseña. Después te pediremos un código de 6 dígitos.",
    email: "Correo electrónico",
    emailPlaceholder: "tu@correo.com",
    password: "Contraseña",
    passwordPlaceholder: "Tu contraseña",
    signIn: "Entrar",
    signingIn: "Comprobando…",
    forgot: "¿Olvidaste tu contraseña o aún no tienes?",
    twoFactorTitle: "Confirma con el código",
    twoFactorLead: "Enviamos un código de 6 dígitos a",
    code: "Código de 6 dígitos",
    verify: "Entrar",
    verifying: "Comprobando…",
    resend: "Reenviar código",
    useAnother: "Usar otra cuenta",
    resetTitle: "Crea o restablece tu contraseña",
    resetLead: "Te enviamos un código para confirmar que el correo es tuyo.",
    resetSend: "Enviar código",
    resetSending: "Enviando…",
    resetCodeTitle: "Tu nueva contraseña",
    resetCodeLead: "Escribe el código que enviamos a",
    newPassword: "Nueva contraseña",
    confirm: "Repite la contraseña",
    save: "Guardar contraseña",
    saving: "Guardando…",
    changeEmail: "Usar otro correo",
    backToLogin: "Volver al inicio de sesión",
    devHint: "Modo local: tu código es",
    errors: {
      "invalid-email": "Ese correo no parece válido.",
      invalid: "Correo o contraseña incorrectos. Si aún no tienes contraseña, créala con el código de tu correo.",
      "rate-limited": "Demasiados intentos. Espera unos minutos.",
      "send-failed": "No pudimos enviar el correo. Inténtalo de nuevo.",
      "email-not-configured": "El acceso por correo aún no está activo. Escríbenos a hola@yahi-arte.com.",
      "invalid-code": "El código no es correcto.",
      expired: "El código caducó. Pide uno nuevo.",
      "too-many-attempts": "Demasiados intentos. Pide un código nuevo.",
      "not-found": "No hay ningún código activo. Pide uno nuevo.",
      "weak-password": "Esa contraseña no cumple los requisitos. Usa una más larga y única.",
      "password-mismatch": "Las contraseñas no coinciden."
    } as Record<string, string>
  },
  en: {
    credentialTitle: "Sign in with your password",
    credentialLead: "Use your email and password. Then we'll ask for a 6-digit code.",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordPlaceholder: "Your password",
    signIn: "Sign in",
    signingIn: "Checking…",
    forgot: "Forgot your password, or don't have one yet?",
    twoFactorTitle: "Confirm with the code",
    twoFactorLead: "We sent a 6-digit code to",
    code: "6-digit code",
    verify: "Sign in",
    verifying: "Checking…",
    resend: "Resend code",
    useAnother: "Use another account",
    resetTitle: "Create or reset your password",
    resetLead: "We'll email you a code to confirm the address is yours.",
    resetSend: "Send code",
    resetSending: "Sending…",
    resetCodeTitle: "Your new password",
    resetCodeLead: "Enter the code we sent to",
    newPassword: "New password",
    confirm: "Repeat the password",
    save: "Save password",
    saving: "Saving…",
    changeEmail: "Use another email",
    backToLogin: "Back to sign in",
    devHint: "Local mode: your code is",
    errors: {
      "invalid-email": "That email doesn't look right.",
      invalid: "Wrong email or password. If you don't have a password yet, create one with the code sent to your email.",
      "rate-limited": "Too many attempts. Try again in a few minutes.",
      "send-failed": "We couldn't send the email. Please try again.",
      "email-not-configured": "Email sign-in is not live yet. Write to hola@yahi-arte.com.",
      "invalid-code": "That code is not correct.",
      expired: "The code expired. Request a new one.",
      "too-many-attempts": "Too many attempts. Request a new code.",
      "not-found": "There is no active code. Request a new one.",
      "weak-password": "That password does not meet the requirements. Use a longer, unique one.",
      "password-mismatch": "The passwords do not match."
    } as Record<string, string>
  }
} as const;

const initialFlow: PasswordFlowState = { step: "credentials", email: "", status: "idle" };
const initialReset: ResetFlowState = { step: "email", email: "", status: "idle" };

const inputClass =
  "w-full rounded-xl border border-ink/12 bg-white py-3 pl-10 pr-10 text-sm text-ink outline-none transition focus:border-copper dark:border-white/15 dark:bg-[#171717] dark:text-white";
const labelClass = "block text-sm font-medium text-ink/80 dark:text-white/70";

function ErrorAlert({ message, copy: t }: { message: string; copy: (typeof copy)["es"] | (typeof copy)["en"] }) {
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
      {t.errors[message] ?? t.errors["invalid-code"]}
    </p>
  );
}

function DevCode({ code, copy: t }: { code?: string; copy: (typeof copy)["es"] | (typeof copy)["en"] }) {
  if (!code) return null;
  return (
    <p className="rounded-lg bg-copper/10 px-3 py-2 text-xs text-copper">
      {t.devHint} <strong className="font-mono tracking-[0.3em]">{code}</strong>
    </p>
  );
}

export function PasswordLogin({
  locale,
  next,
  emailEnabled
}: {
  locale: Locale;
  next: string;
  emailEnabled: boolean;
}) {
  const t = copy[locale];
  const [flow, flowAction, flowPending] = useActionState(passwordFlowAction, initialFlow);
  const [reset, resetAction, resetPending] = useActionState(passwordResetAction, initialReset);
  const [view, setView] = useState<"login" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);
  const resetCodeRef = useRef<HTMLInputElement>(null);

  const resetEmail = reset.email || email;
  const evaluation = evaluatePassword(newPassword, { email: resetEmail });

  useEffect(() => {
    if (view === "login" && flow.step === "2fa") codeRef.current?.focus();
    if (view === "reset" && reset.step === "code") resetCodeRef.current?.focus();
  }, [view, flow.step, reset.step]);

  if (view === "reset") {
    return (
      <div className="space-y-4">
        {reset.step === "email" ? (
          <form action={resetAction} className="space-y-4">
            <input type="hidden" name="intent" value="request" />
            <input type="hidden" name="locale" value={locale} />
            <div>
              <h2 className="font-serif text-2xl text-ink dark:text-white">{t.resetTitle}</h2>
              <p className="mt-1 text-sm text-muted dark:text-white/60">{t.resetLead}</p>
            </div>
            <label className={labelClass} htmlFor="reset-email">
              {t.email}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="reset-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder={t.emailPlaceholder}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClass}
              />
            </div>
            <button
              type="submit"
              disabled={resetPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-copper-solid px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {resetPending ? t.resetSending : t.resetSend}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
            {reset.status === "error" && reset.message && <ErrorAlert message={reset.message} copy={t} />}
            {!emailEnabled && <p className="text-xs text-copper">{t.errors["email-not-configured"]}</p>}
            <button type="button" onClick={() => setView("login")} className="text-xs text-muted underline">
              {t.backToLogin}
            </button>
          </form>
        ) : (
          <form action={resetAction} className="space-y-4">
            <input type="hidden" name="intent" value="reset" />
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="email" value={resetEmail} />
            <div>
              <h2 className="font-serif text-2xl text-ink dark:text-white">{t.resetCodeTitle}</h2>
              <p className="mt-1 text-sm text-muted dark:text-white/60">
                {t.resetCodeLead} <strong className="text-ink dark:text-white">{resetEmail}</strong>
              </p>
            </div>
            <label className={labelClass} htmlFor="reset-code">
              {t.code}
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="reset-code"
                ref={resetCodeRef}
                name="code"
                type="text"
                required
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]*"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
                className={cn(inputClass, "pr-4 text-center font-mono text-xl tracking-[0.5em]")}
              />
            </div>
            <label className={labelClass} htmlFor="reset-password">
              {t.newPassword}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="reset-password"
                name="password"
                type={showNewPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                placeholder={t.passwordPlaceholder}
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                className={inputClass}
              />
              <button
                type="button"
                onClick={() => setShowNewPassword((value) => !value)}
                aria-label={showNewPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
              >
                {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <PasswordStrength password={newPassword} email={resetEmail} locale={locale} />
            <label className={labelClass} htmlFor="reset-confirm">
              {t.confirm}
            </label>
            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="reset-confirm"
                name="confirm"
                type={showNewPassword ? "text" : "password"}
                required
                autoComplete="new-password"
                placeholder={t.passwordPlaceholder}
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className={cn(inputClass, "pr-4")}
              />
            </div>
            <button
              type="submit"
              disabled={resetPending || code.length !== 6 || !evaluation.ok || newPassword !== confirm}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-copper-solid px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {resetPending ? t.saving : t.save}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </button>
            {reset.status === "error" && reset.message && <ErrorAlert message={reset.message} copy={t} />}
            <DevCode code={reset.devCode} copy={t} />
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <button type="submit" name="resend" value="1" formNoValidate className="font-medium text-copper">
                {t.resend}
              </button>
              <button type="button" onClick={() => window.location.assign(`/${locale}/entrar`)} className="text-muted underline">
                {t.changeEmail}
              </button>
            </div>
          </form>
        )}
      </div>
    );
  }

  if (flow.step === "2fa") {
    return (
      <form action={flowAction} className="space-y-4">
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="email" value={flow.email} />
        <input type="hidden" name="next" value={next} />
        <div>
          <h2 className="font-serif text-2xl text-ink dark:text-white">{t.twoFactorTitle}</h2>
          <p className="mt-1 text-sm text-muted dark:text-white/60">
            {t.twoFactorLead} <strong className="text-ink dark:text-white">{flow.maskedEmail ?? flow.email}</strong>
          </p>
        </div>
        <label className={labelClass} htmlFor="password-2fa">
          {t.code}
        </label>
        <div className="relative">
          <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="password-2fa"
            ref={codeRef}
            name="code"
            type="text"
            required
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="[0-9]*"
            maxLength={6}
            placeholder="000000"
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
            className={cn(inputClass, "pr-4 text-center font-mono text-xl tracking-[0.5em]")}
          />
        </div>
        <button
          type="submit"
          name="intent"
          value="verify"
          disabled={flowPending || code.length !== 6}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-copper-solid px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {flowPending ? t.verifying : t.verify}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
        {flow.status === "error" && flow.message && <ErrorAlert message={flow.message} copy={t} />}
        <DevCode code={flow.devCode} copy={t} />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <button type="submit" name="intent" value="resend" formNoValidate className="font-medium text-copper">
            {t.resend}
          </button>
          <button type="submit" name="intent" value="cancel" formNoValidate className="text-muted underline">
            {t.useAnother}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <form action={flowAction} className="space-y-4">
        <input type="hidden" name="intent" value="login" />
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="next" value={next} />
        <div>
          <h2 className="font-serif text-2xl text-ink dark:text-white">{t.credentialTitle}</h2>
          <p className="mt-1 text-sm text-muted dark:text-white/60">{t.credentialLead}</p>
        </div>
        <label className={labelClass} htmlFor="password-email">
          {t.email}
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="password-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={cn(inputClass, "pr-4")}
          />
        </div>
        <label className={labelClass} htmlFor="password-input">
          {t.password}
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="password-input"
            name="password"
            type={showPassword ? "text" : "password"}
            required
            autoComplete="current-password"
            placeholder={t.passwordPlaceholder}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={inputClass}
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <button
          type="submit"
          disabled={flowPending || !email || !password}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-copper-solid px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
        >
          {flowPending ? t.signingIn : t.signIn}
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
        {flow.status === "error" && flow.message && <ErrorAlert message={flow.message} copy={t} />}
        {!emailEnabled && <p className="text-xs text-copper">{t.errors["email-not-configured"]}</p>}
        <button type="button" onClick={() => setView("reset")} className="text-xs font-medium text-copper underline">
          {t.forgot}
        </button>
      </form>
    </div>
  );
}
