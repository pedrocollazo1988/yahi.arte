"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, Mail } from "lucide-react";
import { sendCodeAction, verifyCodeAction, type CodeState } from "@/app/[locale]/entrar/actions";
import { cn } from "@/lib/utils";

type Locale = "es" | "en";

const copy = {
  es: {
    emailTitle: "Entra con tu correo",
    emailLead: "Te enviamos un código de 6 dígitos. Sin contraseñas.",
    email: "Correo electrónico",
    emailPlaceholder: "tu@correo.com",
    send: "Enviar código",
    sending: "Enviando…",
    codeTitle: "Revisa tu correo",
    codeLead: "Escribe el código de 6 dígitos que enviamos a",
    code: "Código de 6 dígitos",
    verify: "Entrar",
    verifying: "Comprobando…",
    resend: "Reenviar código",
    resendIn: "Reenviar en",
    change: "Usar otro correo",
    google: "Continuar con Google",
    or: "o",
    devHint: "Modo local: tu código es",
    noEmail: "El envío de correos no está configurado todavía. Avisa a la tienda para activar el acceso por correo.",
    noGoogle: "El acceso con Google se activará al configurar las credenciales.",
    errors: {
      "invalid-email": "Ese correo no parece válido.",
      "rate-limited": "Pediste demasiados códigos. Espera unos minutos.",
      "send-failed": "No pudimos enviar el correo. Inténtalo de nuevo.",
      "email-not-configured": "El acceso por correo aún no está activo. Escríbenos a hola@yahi-arte.com y te ayudamos.",
      "invalid-code": "El código no es correcto.",
      expired: "El código caducó. Pide uno nuevo.",
      "too-many-attempts": "Demasiados intentos. Pide un código nuevo.",
      "not-found": "No hay ningún código activo. Pide uno nuevo."
    } as Record<string, string>,
    terms: "Al entrar aceptas nuestras políticas de privacidad."
  },
  en: {
    emailTitle: "Sign in with your email",
    emailLead: "We send you a 6-digit code. No passwords.",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    send: "Send code",
    sending: "Sending…",
    codeTitle: "Check your inbox",
    codeLead: "Enter the 6-digit code we sent to",
    code: "6-digit code",
    verify: "Sign in",
    verifying: "Checking…",
    resend: "Resend code",
    resendIn: "Resend in",
    change: "Use another email",
    google: "Continue with Google",
    or: "or",
    devHint: "Local mode: your code is",
    noEmail: "Email delivery is not configured yet. Ask the shop to enable email sign-in.",
    noGoogle: "Google sign-in turns on once credentials are configured.",
    errors: {
      "invalid-email": "That email doesn't look right.",
      "rate-limited": "Too many codes requested. Try again in a few minutes.",
      "send-failed": "We couldn't send the email. Please try again.",
      "email-not-configured": "Email sign-in is not live yet. Write to hola@yahi-arte.com and we'll help you in.",
      "invalid-code": "That code is not correct.",
      expired: "The code expired. Request a new one.",
      "too-many-attempts": "Too many attempts. Request a new code.",
      "not-found": "There is no active code. Request a new one."
    } as Record<string, string>,
    terms: "By signing in you accept our privacy policies."
  }
} as const;

const initialState: CodeState = { step: "email", email: "", status: "idle" };

export function LoginForm({
  locale,
  next,
  googleEnabled,
  emailEnabled
}: {
  locale: Locale;
  next: string;
  googleEnabled: boolean;
  emailEnabled: boolean;
}) {
  const t = copy[locale];
  const [sendState, sendAction, sending] = useActionState(sendCodeAction, initialState);
  const [verifyState, verifyAction, verifying] = useActionState(verifyCodeAction, initialState);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  const step = verifyState.step === "code" || sendState.step === "code" ? "code" : "email";
  const activeEmail = verifyState.email || sendState.email || email;
  const error = verifyState.status === "error" ? verifyState.message : sendState.status === "error" ? sendState.message : undefined;

  useEffect(() => {
    if (sendState.status === "sent") setCooldown(30);
  }, [sendState.status, sendState.devCode]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  const googleHref = `/api/auth/google/start?locale=${locale}${next ? `&next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="space-y-6">
      {step === "email" ? (
        <form action={sendAction} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <div>
            <h2 className="font-serif text-2xl text-ink dark:text-white">{t.emailTitle}</h2>
            <p className="mt-1 text-sm text-muted dark:text-white/60">{t.emailLead}</p>
          </div>
          <label className="block text-sm font-medium text-ink/80 dark:text-white/70" htmlFor="login-email">
            {t.email}
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              inputMode="email"
              placeholder={t.emailPlaceholder}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-ink/12 bg-white py-3 pl-10 pr-4 text-sm text-ink outline-none transition focus:border-copper dark:border-white/15 dark:bg-[#171717] dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={sending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-copper-solid px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {sending ? t.sending : t.send}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
          {!emailEnabled && <p className="text-xs text-copper">{t.noEmail}</p>}
        </form>
      ) : (
        <form action={verifyAction} className="space-y-4">
          <input type="hidden" name="locale" value={locale} />
          <input type="hidden" name="email" value={activeEmail} />
          <input type="hidden" name="next" value={next} />
          <div>
            <h2 className="font-serif text-2xl text-ink dark:text-white">{t.codeTitle}</h2>
            <p className="mt-1 text-sm text-muted dark:text-white/60">
              {t.codeLead} <strong className="text-ink dark:text-white">{activeEmail}</strong>
            </p>
          </div>
          <label className="block text-sm font-medium text-ink/80 dark:text-white/70" htmlFor="login-code">
            {t.code}
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input
              id="login-code"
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
              className="w-full rounded-xl border border-ink/12 bg-white py-3 pl-10 pr-4 text-center font-mono text-xl tracking-[0.5em] text-ink outline-none transition focus:border-copper dark:border-white/15 dark:bg-[#171717] dark:text-white"
            />
          </div>
          <button
            type="submit"
            disabled={verifying || code.length !== 6}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-copper-solid px-5 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            {verifying ? t.verifying : t.verify}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </button>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setCode("");
                setCooldown(0);
                const form = new FormData();
                form.set("email", activeEmail);
                form.set("locale", locale);
                void sendAction(form);
              }}
              disabled={cooldown > 0}
              className="font-medium text-copper disabled:opacity-50"
            >
              {cooldown > 0 ? `${t.resendIn} ${cooldown}s` : t.resend}
            </button>
            <button type="button" onClick={() => { setCode(""); window.location.assign(`/${locale}/entrar`); }} className="text-muted underline">
              {t.change}
            </button>
          </div>
          {sendState.devCode && (
            <p className="rounded-lg bg-copper/10 px-3 py-2 text-xs text-copper">
              {t.devHint} <strong className="font-mono tracking-[0.3em]">{sendState.devCode}</strong>
            </p>
          )}
        </form>
      )}

      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
          {t.errors[error] ?? t.errors["invalid-code"]}
        </p>
      )}

      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-muted">
        <span className="h-px flex-1 bg-ink/10 dark:bg-white/15" />
        {t.or}
        <span className="h-px flex-1 bg-ink/10 dark:bg-white/15" />
      </div>

      {googleEnabled ? (
        <Link
          href={googleHref}
          className={cn(
            "inline-flex w-full items-center justify-center gap-3 rounded-full border border-ink/12 bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:bg-ink/[0.03]",
            "dark:border-white/15 dark:bg-[#171717] dark:text-white dark:hover:bg-white/5"
          )}
        >
          <GoogleIcon />
          {t.google}
        </Link>
      ) : (
        <div className="space-y-1">
          <button
            type="button"
            disabled
            className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-ink/12 bg-white px-5 py-3 text-sm font-semibold text-ink/50 dark:border-white/15 dark:bg-[#171717] dark:text-white/40"
          >
            <GoogleIcon />
            {t.google}
          </button>
          <p className="text-[11px] text-muted">{t.noGoogle}</p>
        </div>
      )}

      <p className="text-center text-[11px] text-muted dark:text-white/40">{t.terms}</p>
    </div>
  );
}

export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-5 w-5", className)} aria-hidden focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}
