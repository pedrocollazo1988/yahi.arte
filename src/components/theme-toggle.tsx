"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ui, tr, type Locale } from "@/lib/i18n";

export function ThemeToggle({ locale, compact = false }: { locale: Locale; compact?: boolean }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (compact) {
    const dark = mounted && resolvedTheme === "dark";
    return (
      <button
        type="button"
        onClick={() => setTheme(dark ? "light" : "dark")}
        aria-label={dark ? tr(ui.common.light, locale) : tr(ui.common.dark, locale)}
        title={dark ? tr(ui.common.light, locale) : tr(ui.common.dark, locale)}
        className="grid h-11 w-11 place-items-center rounded-full text-ink/70 transition hover:bg-orchid-soft/60 hover:text-mauve-deep dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory"
      >
        {dark ? <Sun className="h-[18px] w-[18px]" strokeWidth={1.6} /> : <Moon className="h-[18px] w-[18px]" strokeWidth={1.6} />}
      </button>
    );
  }

  const options = [
    { value: "light", label: tr(ui.common.light, locale), icon: Sun },
    { value: "dark", label: tr(ui.common.dark, locale), icon: Moon },
    { value: "system", label: tr(ui.common.system, locale), icon: Monitor }
  ] as const;

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-line bg-paper/70 p-1 dark:border-ivory/10 dark:bg-ivory/5" role="group" aria-label={tr(ui.common.theme, locale)}>
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = mounted && theme === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => setTheme(opt.value)}
            aria-label={opt.label}
            aria-pressed={active}
            title={opt.label}
            className={cn(
              "grid h-9 w-9 place-items-center rounded-full transition",
              active ? "bg-orchid text-ivory" : "text-ink/60 hover:bg-orchid-soft/50 hover:text-ink dark:text-ivory/60 dark:hover:bg-ivory/10 dark:hover:text-ivory"
            )}
          >
            <Icon className="h-4 w-4" strokeWidth={1.6} aria-hidden />
          </button>
        );
      })}
      <span className="sr-only">{mounted ? resolvedTheme : ""}</span>
    </div>
  );
}
