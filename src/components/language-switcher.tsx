"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ locale }: { locale: "es" | "en" }) {
  const pathname = usePathname() || `/${locale}`;
  const targetFor = (value: "es" | "en") =>
    pathname.replace(/^\/(es|en)(?=\/|$)/, `/${value}`) || `/${value}`;

  return (
    <div className="flex items-center rounded-full border border-ink/10 bg-white/60 p-1 text-[11px] font-semibold uppercase tracking-wider dark:border-white/10 dark:bg-white/5" aria-label={locale === "es" ? "Idioma" : "Language"}>
      {(["es", "en"] as const).map((value) => (
        <Link
          key={value}
          href={targetFor(value)}
          hrefLang={value}
          aria-current={locale === value ? "page" : undefined}
          className={cn(
            "rounded-full px-2 py-1 transition",
            locale === value ? "bg-copper-solid text-white" : "text-ink/60 hover:text-ink dark:text-white/60 dark:hover:text-white"
          )}
        >
          {value.toUpperCase()}
        </Link>
      ))}
    </div>
  );
}
