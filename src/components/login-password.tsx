"use client";

import { useActionState, useEffect, useRef, useState, type RefObject } from "react";
import { Eye, EyeOff, KeyRound, Lock, Mail, ShieldCheck } from "lucide-react";
import {
  passwordFlowAction,
  passwordResetAction,
  registerFlowAction,
  type PasswordFlowState,
  type RegisterFlowState,
  type ResetFlowState
} from "@/app/[locale]/entrar/actions";
import { PasswordStrength } from "@/components/password-strength";
import { evaluatePassword } from "@/lib/password-rules";
import { cn } from "@/lib/utils";

type Locale = "es" | "en";
type Mode = "login" | "create" | "reset";

const copy = {
  es: {
    modeLogin: "Iniciar sesión",
    modeCreate: "Crear cuenta",
    loginTitle: "Entra con tu contraseña",
    loginLead: "Usa tu correo y contraseña. Después confirmaremos con un código de 6 dígitos.",
    createTitle: "Crea tu cuenta",
    createLead: "Elige una contraseña larga y única. Te enviaremos un código para confirmar tu correo.",
    twoFactorTitle: "Confirma con el código",
    twoFactorLead: "Enviamos un código de 6 dígitos a",
    createCodeTitle: "Confirma tu correo",
    createCodeLead: "Enviamos un código de 6 dígitos a",
    resetTitle: "Recupera tu contraseña",
    resetLead: "Te enviamos un código para confirmar que el correo es tuyo.",
    resetCodeTitle: "Tu nueva contraseña",
    resetCodeLead: "Escribe el código que enviamos a",
    email: "Correo electrónico",
    emailPlaceholder: "tu@correo.com",
    password: "Contraseña",
    passwordPlaceholder: "Tu contraseña",
    newPassword: "Nueva contraseña",
    confirm: "Repite la contraseña",
    continueLabel: "Continuar",
    signIn: "Entrar",
    signingIn: "Comprobando…",
    verifying: "Comprobando…",
    sendCode: "Enviar código",
    sending: "Enviando…",
    create: "Crear cuenta",
    creating: "Creando…",
    save: "Guardar contraseña",
    saving: "Guardando…",
    code: "Código de 6 dígitos",
    resend: "Reenviar código",
    useAnother: "Usar otra cuenta",
    changeData: "Cambiar datos",
    backToLogin: "Volver al inicio de sesión",
    forgot: "¿Olvidaste tu contraseña?",
    noAccount: "¿No tienes cuenta? Crear una",
    haveAccount: "¿Ya tienes cuenta? Inicia sesión",
    devHint: "Modo local: tu código es",
    accountExists: "Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña.",
    errors: {
      "invalid-email": "Ese correo no parece válido.",
      invalid: "Correo o contraseña incorrectos.",
      "rate-limited": "Demasiados intentos. Espera unos minutos.",
      "send-failed": "No pudimos enviar el correo. Inténtalo de nuevo.",
      "email-not-configured": "El envío de correos no está configurado. Escríbenos a yahiarte02@gmail.com.",
      "invalid-code": "El código no es correcto.",
      expired: "El código caducó. Pide uno nuevo.",
      "too-many-attempts": "Demasiados intentos. Pide un código nuevo.",
      "not-found": "No hay ningún código activo. Pide uno nuevo.",
      "weak-password": "Esa contraseña no cumple los requisitos. Usa una más larga y única.",
      "password-mismatch": "Las contraseñas no coinciden.",
      "account-exists": "Ya existe una cuenta con ese correo. Inicia sesión o recupera tu contraseña."
    } as Record<string, string>
  },
  en: {
    modeLogin: "Sign in",
    modeCreate: "Create account",
    loginTitle: "Sign in with your password",
    loginLead: "Use your email and password. Then we'll confirm with a 6-digit code.",
    createTitle: "Create your account",
    createLead: "Choose a long, unique password. We'll email you a code to confirm your address.",
    twoFactorTitle: "Confirm with the code",
    twoFactorLead: "We sent a 6-digit code to",
    createCodeTitle: "Confirm your email",
    createCodeLead: "We sent a 6-digit code to",
    resetTitle: "Recover your password",
    resetLead: "We'll email you a code to confirm the address is yours.",
    resetCodeTitle: "Your new password",
    resetCodeLead: "Enter the code we sent to",
    email: "Email address",
    emailPlaceholder: "you@example.com",
    password: "Password",
    passwordPlaceholder: "Your password",
    newPassword: "New password",
    confirm: "Repeat the password",
    continueLabel: "Continue",
    signIn: "Sign in",
    signingIn: "Checking…",
    verifying: "Checking…",
    sendCode: "Send code",
    sending: "Sending…",
    create: "Create account",
    creating: "Creating…",
    save: "Save password",
    saving: "Saving…",
    code: "6-digit code",
    resend: "Resend code",
    useAnother: "Use another account",
    changeData: "Change details",
    backToLogin: "Back to sign in",
    forgot: "Forgot your password?",
    noAccount: "Don't have an account? Create one",
    haveAccount: "Already have an account? Sign in",
    devHint: "Local mode: your code is",
    accountExists: "An account with that email already exists. Sign in or recover your password.",
    errors: {
      "invalid-email": "That email doesn't look right.",
      invalid: "Wrong email or password.",
      "rate-limited": "Too many attempts. Try again in a few minutes.",
      "send-failed": "We couldn't send the email. Please try again.",
      "email-not-configured": "Email delivery is not configured. Write to yahiarte02@gmail.com.",
      "invalid-code": "That code is not correct.",
      expired: "The code expired. Request a new one.",
      "too-many-attempts": "Too many attempts. Request a new code.",
      "not-found": "There is no active code. Request a new one.",
      "weak-password": "That password does not meet the requirements. Use a longer, unique one.",
      "password-mismatch": "The passwords do not match.",
      "account-exists": "An account with that email already exists. Sign in or recover your password."
    } as Record<string, string>
  }
} as const;

type Copy = (typeof copy)["es"] | (typeof copy)["en"];

const initialLogin: PasswordFlowState = { step: "credentials", email: "", status: "idle" };
const initialCreate: RegisterFlowState = { step: "details", email: "", status: "idle" };
const initialReset: ResetFlowState = { step: "email", email: "", status: "idle" };

const inputClass =
  "w-full rounded-field border border-ink/12 bg-paper py-2.5 pl-10 pr-10 text-sm text-ink outline-none transition focus:border-copper dark:border-ivory/15 dark:bg-night-raised dark:text-ivory";
const readOnlyClass = "bg-ink/[0.03] text-muted dark:bg-paper/[0.02]";
const labelClass = "block text-sm font-medium text-ink/80 dark:text-ivory/70";

function ErrorAlert({ message, copy: t }: { message: string; copy: Copy }) {
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300">
      {t.errors[message] ?? t.errors["invalid-code"]}
    </p>
  );
}

function DevCode({ code, copy: t }: { code?: string; copy: Copy }) {
  if (!code) return null;
  return (
    <p className="rounded-lg bg-copper/10 px-3 py-2 text-xs text-copper">
      {t.devHint} <strong className="font-mono tracking-[0.3em]">{code}</strong>
    </p>
  );
}

function CodeField({
  id,
  refValue,
  value,
  onChange
}: {
  id: string;
  refValue: RefObject<HTMLInputElement | null>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="relative">
      <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
      <input
        id={id}
        ref={refValue}
        name="code"
        type="text"
        required
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={6}
        placeholder="000000"
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, 6))}
        className={cn(inputClass, "pr-4 text-center font-mono text-xl tracking-[0.5em]")}
      />
    </div>
  );
}

function PasswordField({
  id,
  name,
  label,
  autoComplete,
  value,
  onChange,
  readOnly,
  show,
  onToggleShow
}: {
  id: string;
  name: string;
  label: string;
  autoComplete: string;
  value: string;
  onChange: (value: string) => void;
  readOnly: boolean;
  show: boolean;
  onToggleShow: () => void;
}) {
  return (
    <div>
      <label className={labelClass} htmlFor={id}>
        {label}
      </label>
      <div className="relative">
        <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          required
          autoComplete={autoComplete}
          placeholder="••••••••••••"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          readOnly={readOnly}
          className={cn(inputClass, readOnly && readOnlyClass)}
        />
        {!readOnly && (
          <button
            type="button"
            onClick={onToggleShow}
            aria-label={show ? "Ocultar contraseña" : "Mostrar contraseña"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        )}
      </div>
    </div>
  );
}

type PanelProps = {
  t: Copy;
  locale: Locale;
  next: string;
  emailEnabled: boolean;
  email: string;
  setEmail: (value: string) => void;
  onMode: (mode: Mode) => void;
};

function LoginPanel({ t, locale, next, emailEnabled, email, setEmail, onMode }: PanelProps) {
  const [state, action, pending] = useActionState(passwordFlowAction, initialLogin);
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);
  const phase = state.step === "2fa";

  useEffect(() => {
    if (phase) codeRef.current?.focus();
  }, [phase]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={next} />
      <div>
        <h2 className="font-serif text-xl text-ink sm:text-2xl dark:text-ivory">{phase ? t.twoFactorTitle : t.loginTitle}</h2>
        <p className="mt-1 text-xs text-muted sm:text-sm dark:text-ivory/60">
          {phase ? (
            <>
              {t.twoFactorLead} <strong className="text-ink dark:text-ivory">{state.maskedEmail ?? email}</strong>
            </>
          ) : (
            t.loginLead
          )}
        </p>
      </div>

      <div>
        <label className={labelClass} htmlFor="login-email">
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
            readOnly={phase}
            className={cn(inputClass, phase && readOnlyClass)}
          />
        </div>
      </div>

      <PasswordField
        id="login-password"
        name="password"
        label={t.password}
        autoComplete="current-password"
        value={password}
        onChange={setPassword}
        readOnly={phase}
        show={show}
        onToggleShow={() => setShow((value) => !value)}
      />

      {phase && (
        <>
          <div>
            <label className={labelClass} htmlFor="login-code">
              {t.code}
            </label>
            <CodeField id="login-code" refValue={codeRef} value={code} onChange={setCode} />
          </div>
          <DevCode code={state.devCode} copy={t} />
          <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              name="intent"
              value="resend"
              formNoValidate
              disabled={pending}
              onClick={() => setCode("")}
              className="font-medium text-copper disabled:cursor-not-allowed disabled:bg-sand disabled:text-mauve-deep disabled:opacity-100"
            >
              {t.resend}
            </button>
            <button
              type="submit"
              name="intent"
              value="cancel"
              formNoValidate
              disabled={pending}
              onClick={() => {
                setCode("");
                setPassword("");
                setEmail("");
              }}
              className="text-muted underline disabled:cursor-not-allowed disabled:bg-sand disabled:text-mauve-deep disabled:opacity-100"
            >
              {t.useAnother}
            </button>
          </div>
        </>
      )}

      <button
        type="submit"
        name="intent"
        value={phase ? "verify" : "login"}
        disabled={pending || (phase ? code.length !== 6 : !email || !password)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-btn bg-copper-solid px-5 py-2.5 text-sm font-semibold text-ivory transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-sand disabled:text-mauve-deep disabled:opacity-100"
      >
        {phase ? (pending ? t.verifying : t.signIn) : pending ? t.signingIn : t.continueLabel}
      </button>

      {state.status === "error" && state.message && <ErrorAlert message={state.message} copy={t} />}
      {!emailEnabled && <p className="text-xs text-copper">{t.errors["email-not-configured"]}</p>}

      {!phase && (
        <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
          <button type="button" onClick={() => onMode("reset")} className="text-muted underline">
            {t.forgot}
          </button>
          <button type="button" onClick={() => onMode("create")} className="font-medium text-copper">
            {t.noAccount}
          </button>
        </div>
      )}
    </form>
  );
}

function CreatePanel({ t, locale, next, emailEnabled, email, setEmail, onMode }: PanelProps) {
  const [state, action, pending] = useActionState(registerFlowAction, initialCreate);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);
  const phase = state.step === "code";
  const evaluation = evaluatePassword(password, { email });

  useEffect(() => {
    if (phase) codeRef.current?.focus();
  }, [phase]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={next} />
      <div>
        <h2 className="font-serif text-xl text-ink sm:text-2xl dark:text-ivory">{phase ? t.createCodeTitle : t.createTitle}</h2>
        <p className="mt-1 text-xs text-muted sm:text-sm dark:text-ivory/60">
          {phase ? (
            <>
              {t.createCodeLead} <strong className="text-ink dark:text-ivory">{state.email || email}</strong>
            </>
          ) : (
            t.createLead
          )}
        </p>
      </div>

      <div>
        <label className={labelClass} htmlFor="create-email">
          {t.email}
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="create-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            inputMode="email"
            placeholder={t.emailPlaceholder}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            readOnly={phase}
            className={cn(inputClass, phase && readOnlyClass)}
          />
        </div>
      </div>

      <PasswordField
        id="create-password"
        name="password"
        label={t.newPassword}
        autoComplete="new-password"
        value={password}
        onChange={setPassword}
        readOnly={phase}
        show={show}
        onToggleShow={() => setShow((value) => !value)}
      />

      <div>
        <label className={labelClass} htmlFor="create-confirm">
          {t.confirm}
        </label>
        <div className="relative">
          <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id="create-confirm"
            name="confirm"
            type={show ? "text" : "password"}
            required
            autoComplete="new-password"
            placeholder="••••••••••••"
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            readOnly={phase}
            className={cn(inputClass, "pr-4", phase && readOnlyClass)}
          />
        </div>
      </div>

      <PasswordStrength password={password} email={email} locale={locale} />

      {phase && (
        <>
          <div>
            <label className={labelClass} htmlFor="create-code">
              {t.code}
            </label>
            <CodeField id="create-code" refValue={codeRef} value={code} onChange={setCode} />
          </div>
          <DevCode code={state.devCode} copy={t} />
          <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              name="intent"
              value="resend"
              formNoValidate
              disabled={pending}
              onClick={() => setCode("")}
              className="font-medium text-copper disabled:cursor-not-allowed disabled:bg-sand disabled:text-mauve-deep disabled:opacity-100"
            >
              {t.resend}
            </button>
            <button
              type="submit"
              name="intent"
              value="cancel"
              formNoValidate
              disabled={pending}
              onClick={() => setCode("")}
              className="text-muted underline disabled:cursor-not-allowed disabled:bg-sand disabled:text-mauve-deep disabled:opacity-100"
            >
              {t.changeData}
            </button>
          </div>
        </>
      )}

      <button
        type="submit"
        name="intent"
        value={phase ? "verify" : "start"}
        disabled={
          pending ||
          (phase ? code.length !== 6 : !email || !password || password !== confirm || !evaluation.ok)
        }
        className="inline-flex w-full items-center justify-center gap-2 rounded-btn bg-copper-solid px-5 py-2.5 text-sm font-semibold text-ivory transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-sand disabled:text-mauve-deep disabled:opacity-100"
      >
        {phase ? (pending ? t.creating : t.create) : pending ? t.sending : t.sendCode}
      </button>

      {state.status === "error" && state.message && <ErrorAlert message={state.message} copy={t} />}
      {state.status === "error" && state.message === "account-exists" && (
        <button type="button" onClick={() => onMode("login")} className="text-sm font-medium text-copper">
          {t.haveAccount}
        </button>
      )}
      {!emailEnabled && <p className="text-xs text-copper">{t.errors["email-not-configured"]}</p>}

      {!phase && (
        <button type="button" onClick={() => onMode("login")} className="text-xs text-muted underline">
          {t.haveAccount}
        </button>
      )}
    </form>
  );
}

function ResetPanel({ t, locale, next, emailEnabled, email, setEmail, onMode }: PanelProps) {
  const [state, action, pending] = useActionState(passwordResetAction, initialReset);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [code, setCode] = useState("");
  const [show, setShow] = useState(false);
  const codeRef = useRef<HTMLInputElement>(null);
  const phase = state.step === "code";
  const evaluation = evaluatePassword(password, { email });

  useEffect(() => {
    if (phase) codeRef.current?.focus();
  }, [phase]);

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="next" value={next} />
      <div>
        <h2 className="font-serif text-xl text-ink sm:text-2xl dark:text-ivory">{phase ? t.resetCodeTitle : t.resetTitle}</h2>
        <p className="mt-1 text-xs text-muted sm:text-sm dark:text-ivory/60">
          {phase ? (
            <>
              {t.resetCodeLead} <strong className="text-ink dark:text-ivory">{state.email || email}</strong>
            </>
          ) : (
            t.resetLead
          )}
        </p>
      </div>

      <div>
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
            readOnly={phase}
            className={cn(inputClass, phase && readOnlyClass)}
          />
        </div>
      </div>

      {phase && (
        <>
          <div>
            <label className={labelClass} htmlFor="reset-code">
              {t.code}
            </label>
            <CodeField id="reset-code" refValue={codeRef} value={code} onChange={setCode} />
          </div>
          <PasswordField
            id="reset-password"
            name="password"
            label={t.newPassword}
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
            readOnly={false}
            show={show}
            onToggleShow={() => setShow((value) => !value)}
          />
          <div>
            <label className={labelClass} htmlFor="reset-confirm">
              {t.confirm}
            </label>
            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
              <input
                id="reset-confirm"
                name="confirm"
                type={show ? "text" : "password"}
                required
                autoComplete="new-password"
                placeholder="••••••••••••"
                value={confirm}
                onChange={(event) => setConfirm(event.target.value)}
                className={cn(inputClass, "pr-4")}
              />
            </div>
          </div>
          <PasswordStrength password={password} email={email} locale={locale} />
          <DevCode code={state.devCode} copy={t} />
          <div className="flex flex-col gap-2 text-xs sm:flex-row sm:items-center sm:justify-between">
            <button
              type="submit"
              name="intent"
              value="request"
              formNoValidate
              disabled={pending}
              onClick={() => setCode("")}
              className="font-medium text-copper disabled:cursor-not-allowed disabled:bg-sand disabled:text-mauve-deep disabled:opacity-100"
            >
              {t.resend}
            </button>
            <button type="button" onClick={() => onMode("login")} className="text-muted underline">
              {t.backToLogin}
            </button>
          </div>
        </>
      )}

      <button
        type="submit"
        name="intent"
        value={phase ? "reset" : "request"}
        disabled={
          pending ||
          (phase ? code.length !== 6 || !evaluation.ok || password !== confirm : !email)
        }
        className="inline-flex w-full items-center justify-center gap-2 rounded-btn bg-copper-solid px-5 py-2.5 text-sm font-semibold text-ivory transition hover:brightness-110 disabled:cursor-not-allowed disabled:bg-sand disabled:text-mauve-deep disabled:opacity-100"
      >
        {phase ? (pending ? t.saving : t.save) : pending ? t.sending : t.sendCode}
      </button>

      {state.status === "error" && state.message && <ErrorAlert message={state.message} copy={t} />}
      {!emailEnabled && <p className="text-xs text-copper">{t.errors["email-not-configured"]}</p>}

      {!phase && (
        <button type="button" onClick={() => onMode("login")} className="text-xs text-muted underline">
          {t.backToLogin}
        </button>
      )}
    </form>
  );
}

export type AuthMode = Mode;

export function PasswordLogin({
  locale,
  next,
  emailEnabled,
  initialMode = "login",
  initialEmail = ""
}: {
  locale: Locale;
  next: string;
  emailEnabled: boolean;
  initialMode?: Mode;
  initialEmail?: string;
}) {
  const t = copy[locale];
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState(initialEmail);

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label={locale === "es" ? "Acceso a tu cuenta" : "Account access"}
        className="grid grid-cols-2 gap-1 rounded-full bg-ink/[0.04] p-1 dark:bg-paper/5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode !== "create"}
          onClick={() => setMode("login")}
          className={cn(
            "rounded-full px-3 py-1.5 text-sm font-medium transition",
            mode !== "create"
              ? "bg-paper text-ink shadow-sm dark:bg-night-raised dark:text-ivory"
              : "text-muted hover:text-ink dark:text-ivory/60 dark:hover:text-ivory"
          )}
        >
          {t.modeLogin}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "create"}
          onClick={() => setMode("create")}
          className={cn(
            "rounded-full px-3 py-1.5 text-sm font-medium transition",
            mode === "create"
              ? "bg-paper text-ink shadow-sm dark:bg-night-raised dark:text-ivory"
              : "text-muted hover:text-ink dark:text-ivory/60 dark:hover:text-ivory"
          )}
        >
          {t.modeCreate}
        </button>
      </div>

      {mode === "login" && (
        <LoginPanel
          key="login"
          t={t}
          locale={locale}
          next={next}
          emailEnabled={emailEnabled}
          email={email}
          setEmail={setEmail}
          onMode={setMode}
        />
      )}
      {mode === "create" && (
        <CreatePanel
          key="create"
          t={t}
          locale={locale}
          next={next}
          emailEnabled={emailEnabled}
          email={email}
          setEmail={setEmail}
          onMode={setMode}
        />
      )}
      {mode === "reset" && (
        <ResetPanel
          key="reset"
          t={t}
          locale={locale}
          next={next}
          emailEnabled={emailEnabled}
          email={email}
          setEmail={setEmail}
          onMode={setMode}
        />
      )}
    </div>
  );
}
