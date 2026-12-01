"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

export function AdminThemeToggle({ locale }: { locale: Locale }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const options = [
    { value: "light", label: adminT(locale, "common.theme") + ": " + (locale === "es" ? "claro" : "light"), icon: Sun },
    { value: "dark", label: adminT(locale, "common.theme") + ": " + (locale === "es" ? "oscuro" : "dark"), icon: Moon },
    { value: "system", label: adminT(locale, "common.theme") + ": " + (locale === "es" ? "sistema" : "system"), icon: Monitor }
  ] as const;

  return (
    <div className="flex items-center gap-0.5 rounded-full border border-ink/10 bg-white/70 p-1 dark:border-white/10 dark:bg-white/5" role="group" aria-label={adminT(locale, "common.theme")}>
      {options.map((option) => {
        const Icon = option.icon;
        const active = mounted && theme === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setTheme(option.value)}
            aria-label={option.label}
            aria-pressed={active}
            title={option.label}
            className={cn(
              "grid h-7 w-7 place-items-center rounded-full transition",
              active ? "bg-gradient-to-r from-candy via-rose-500 to-grape text-white" : "text-ink/55 hover:text-ink dark:text-white/55 dark:hover:text-white"
            )}
          >
            <Icon className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}
