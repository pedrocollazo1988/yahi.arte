"use client";

import Link from "next/link";
import { PasswordLogin } from "@/components/login-password";
import { cn } from "@/lib/utils";

type Locale = "es" | "en";

const copy = {
  es: {
    google: "Continuar con Google",
    or: "o",
    noGoogle: "El acceso con Google se activará al configurar las credenciales.",
    terms: "Al entrar aceptas nuestras políticas de privacidad."
  },
  en: {
    google: "Continue with Google",
    or: "or",
    noGoogle: "Google sign-in turns on once credentials are configured.",
    terms: "By signing in you accept our privacy policies."
  }
} as const;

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
  const googleHref = `/api/auth/google/start?locale=${locale}${next ? `&next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="space-y-6">
      <PasswordLogin locale={locale} next={next} emailEnabled={emailEnabled} />

      <div className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-muted">
        <span className="h-px flex-1 bg-ink/10 dark:bg-paper/15" />
        {t.or}
        <span className="h-px flex-1 bg-ink/10 dark:bg-paper/15" />
      </div>

      {googleEnabled ? (
        <Link
          href={googleHref}
          className={cn(
            "inline-flex w-full items-center justify-center gap-3 rounded-full border border-ink/12 bg-paper px-5 py-3 text-sm font-semibold text-ink transition hover:bg-ink/[0.03]",
            "dark:border-ivory/15 dark:bg-night-raised dark:text-ivory dark:hover:bg-paper/5"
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
            className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-ink/12 bg-paper px-5 py-3 text-sm font-semibold text-ink/50 dark:border-ivory/15 dark:bg-night-raised dark:text-ivory/40"
          >
            <GoogleIcon />
            {t.google}
          </button>
          <p className="text-[11px] text-muted">{t.noGoogle}</p>
        </div>
      )}

      <p className="text-center text-[11px] text-muted dark:text-ivory/40">{t.terms}</p>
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
