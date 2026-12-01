"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ui, tr, type Locale } from "@/lib/i18n";

export function ThemeToggle({ locale }: { locale: Locale }) {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const options = [
    { value: "light", label: tr(ui.common.light, locale), icon: Sun },
    { value: "dark", label: tr(ui.common.dark, locale), icon: Moon },
    { value: "system", label: tr(ui.common.system, locale), icon: Monitor }
  ] as const;

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-ink/10 bg-white/60 p-1 dark:border-white/10 dark:bg-white/5" role="group" aria-label={tr(ui.common.theme, locale)}>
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
              "grid h-8 w-8 place-items-center rounded-full transition",
              active ? "bg-gradient-to-r from-candy via-rose-500 to-grape text-white" : "text-ink/60 hover:text-ink dark:text-white/60 dark:hover:text-white"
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
