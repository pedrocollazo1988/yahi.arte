"use client";

import { PasswordLogin } from "@/components/login-password";

type Locale = "es" | "en";

const copy = {
  es: {
    terms: "Al entrar aceptas nuestras políticas de privacidad."
  },
  en: {
    terms: "By signing in you accept our privacy policies."
  }
} as const;

export function LoginForm({
  locale,
  next,
  emailEnabled
}: {
  locale: Locale;
  next: string;
  emailEnabled: boolean;
}) {
  return (
    <div className="space-y-5">
      <PasswordLogin locale={locale} next={next} emailEnabled={emailEnabled} />
      <p className="text-center text-[11px] text-muted dark:text-white/40">{copy[locale].terms}</p>
    </div>
  );
}
