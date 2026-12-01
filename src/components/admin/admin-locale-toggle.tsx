"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { setAdminLocaleAction } from "@/app/admin/actions";
import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AdminLocaleToggle({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const change = (value: Locale) => {
    if (value === locale) return;
    startTransition(async () => {
      await setAdminLocaleAction(value);
      router.refresh();
    });
  };

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-ink/10 bg-white/70 p-1 text-[11px] font-semibold uppercase tracking-wide dark:border-white/10 dark:bg-white/5" aria-label="Idioma">
      {(["es", "en"] as const).map((value) => (
        <button
          key={value}
          type="button"
          disabled={pending}
          onClick={() => change(value)}
          aria-pressed={locale === value}
          className={cn(
            "rounded-full px-2 py-1 transition",
            locale === value ? "bg-gradient-to-r from-candy to-grape text-white" : "text-ink/55 hover:text-ink dark:text-white/55 dark:hover:text-white"
          )}
        >
          {value.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
