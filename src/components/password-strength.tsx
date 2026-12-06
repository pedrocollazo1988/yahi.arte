"use client";

import { evaluatePassword, PASSWORD_MIN_LENGTH, type PasswordReason } from "@/lib/password-rules";
import { cn } from "@/lib/utils";

type Locale = "es" | "en";

const copy = {
  es: {
    label: "Seguridad de la contraseña",
    levels: { debil: "Débil", fuerte: "Fuerte", robusta: "Robusta" },
    empty: `Mínimo ${PASSWORD_MIN_LENGTH} caracteres. Mejor una frase larga y única.`,
    hints: {
      short: `Faltan caracteres: el mínimo son ${PASSWORD_MIN_LENGTH}.`,
      long: "Máximo 128 caracteres.",
      common: "Es una contraseña común. Elige otra que no esté en listas públicas.",
      context: "Evita incluir tu nombre, tu correo o el nombre de la tienda.",
      repetitive: "Evita letras o patrones repetidos.",
      sequence: "Mejor evita secuencias como 1234, abcd o qwerty.",
      predictable: "Usa más caracteres distintos.",
      breached: "Aparece en filtraciones conocidas. Elige otra distinta.",
      strong: "Cumple los requisitos. Añade longitud para llegar a robusta.",
      robust: "Excelente: longitud y variedad suficientes."
    } as Record<PasswordReason | "strong" | "robust", string>
  },
  en: {
    label: "Password strength",
    levels: { debil: "Weak", fuerte: "Strong", robusta: "Robust" },
    empty: `At least ${PASSWORD_MIN_LENGTH} characters. A long, unique passphrase is best.`,
    hints: {
      short: `Not enough characters: the minimum is ${PASSWORD_MIN_LENGTH}.`,
      long: "Maximum 128 characters.",
      common: "This is a common password. Choose one that is not on public lists.",
      context: "Do not include your name, email or the shop name.",
      repetitive: "Avoid repeated letters or patterns.",
      sequence: "Avoid sequences such as 1234, abcd or qwerty.",
      predictable: "Use more distinct characters.",
      breached: "It appears in known breaches. Choose a different one.",
      strong: "It meets the minimum. Add length to reach robust.",
      robust: "Excellent: enough length and variety."
    } as Record<PasswordReason | "strong" | "robust", string>
  }
} as const;

export function PasswordStrength({
  password,
  email,
  name,
  locale
}: {
  password: string;
  email?: string;
  name?: string;
  locale: Locale;
}) {
  const t = copy[locale];
  const evaluation = evaluatePassword(password, { email, name });
  const filled = password ? evaluation.score + 1 : 0;
  const tone =
    evaluation.level === "debil"
      ? "bg-red-500"
      : evaluation.level === "fuerte"
        ? "bg-amber-500"
        : "bg-emerald-600";
  const labelTone =
    evaluation.level === "debil"
      ? "text-red-600 dark:text-red-400"
      : evaluation.level === "fuerte"
        ? "text-amber-600 dark:text-amber-400"
        : "text-emerald-700 dark:text-emerald-400";

  let hint: string = t.empty;
  if (password) {
    const reason = evaluation.reasons.find((item) => item !== "long") ?? evaluation.reasons[0];
    if (!evaluation.ok) hint = t.hints[reason ?? "short"];
    else hint = evaluation.level === "robusta" ? t.hints.robust : t.hints.strong;
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-muted dark:text-ivory/50">{t.label}</span>
        <span className={cn("font-semibold", password ? labelTone : "text-muted dark:text-ivory/40")} aria-live="polite">
          {password ? t.levels[evaluation.level] : "—"}
        </span>
      </div>
      <div className="flex gap-1.5" aria-hidden>
        {[0, 1, 2].map((index) => (
          <span
            key={index}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              index < filled ? tone : "bg-ink/10 dark:bg-paper/10"
            )}
          />
        ))}
      </div>
      <p className="text-[11px] leading-relaxed text-muted dark:text-ivory/45">{hint}</p>
    </div>
  );
}
