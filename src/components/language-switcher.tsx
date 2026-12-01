"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({ locale }: { locale: "es" | "en" }) {
  const pathname = usePathname() || `/${locale}`;
  const other = locale === "es" ? "en" : "es";
  const target = pathname.replace(/^\/(es|en)(?=\/|$)/, `/${other}`) || `/${other}`;

  return (
    <div className="flex items-center rounded-full border border-ink/10 bg-white/60 p-1 text-[11px] font-semibold uppercase tracking-wider dark:border-white/10 dark:bg-white/5" aria-label="Language">
      <span className={cn("rounded-full px-2 py-1", locale === "es" ? "bg-gradient-to-r from-candy via-rose-500 to-grape text-white" : "text-ink/50 dark:text-white/50")}>ES</span>
      <Link href={target} className="rounded-full px-2 py-1 text-ink/60 transition hover:text-ink dark:text-white/60 dark:hover:text-white" hrefLang={other}>
        EN
      </Link>
    </div>
  );
}
