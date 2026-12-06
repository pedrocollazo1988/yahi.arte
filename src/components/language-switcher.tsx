"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ locale, compact = false }: { locale: "es" | "en"; compact?: boolean }) {
  const pathname = usePathname() || `/${locale}`;
  const targetFor = (value: "es" | "en") =>
    pathname.replace(/^\/(es|en)(?=\/|$)/, `/${value}`) || `/${value}`;
  const remember = (value: "es" | "en") => {
    document.cookie = `NEXT_LOCALE=${value}; path=/; max-age=31536000; samesite=lax`;
  };

  if (compact) {
    const other = locale === "es" ? "en" : "es";
    return (
      <Link
        href={targetFor(other)}
        hrefLang={other}
        onClick={() => remember(other)}
        className="grid h-11 w-11 place-items-center rounded-full border border-line bg-paper/70 text-[11px] font-semibold uppercase tracking-wider text-ink/70 transition hover:border-orchid/40 hover:text-mauve-deep dark:border-ivory/10 dark:bg-ivory/5 dark:text-ivory/70 dark:hover:text-ivory"
      >
        {other.toUpperCase()}
        <span className="sr-only">{locale === "es" ? " English" : " Español"}</span>
      </Link>
    );
  }

  return (
    <div role="group" className="flex items-center rounded-full border border-line bg-paper/70 p-1 text-[11px] font-semibold uppercase tracking-wider dark:border-ivory/10 dark:bg-ivory/5" aria-label={locale === "es" ? "Idioma" : "Language"}>
      {(["es", "en"] as const).map((value) => (
        <Link
          key={value}
          href={targetFor(value)}
          hrefLang={value}
          onClick={() => remember(value)}
          aria-current={locale === value ? "page" : undefined}
          className={cn(
            "grid min-h-8 min-w-9 place-items-center rounded-full px-2 py-1 transition",
            locale === value ? "bg-orchid text-ivory" : "text-ink/60 hover:bg-orchid-soft/50 hover:text-ink dark:text-ivory/60 dark:hover:bg-ivory/10 dark:hover:text-ivory"
          )}
        >
          {value.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
