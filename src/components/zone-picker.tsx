"use client";

import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { provinces } from "@/data/zones";
import { daysLabel, pick, ui, tr } from "@/lib/i18n";
import { useLocale } from "@/components/locale";
import { cn } from "@/lib/utils";

export function ZonePicker({ compact = false, onCopper = false }: { compact?: boolean; onCopper?: boolean }) {
  const locale = useLocale();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const saved = Number(localStorage.getItem("yahi-zone") ?? "0");
    if (saved >= 0 && saved < provinces.length) setIndex(saved);
  }, []);

  const province = provinces[index];

  return (
    <label className={cn("inline-flex items-center gap-1.5 text-xs", compact && "text-[11px]", onCopper ? "text-white/90 dark:text-ink/85" : "text-ink/70 dark:text-white/70")}>
      <MapPin className={cn("h-3.5 w-3.5", onCopper ? "text-white dark:text-ink" : "text-copper")} aria-hidden />
      <span className="hidden sm:inline">{tr(ui.common.address, locale) === "Address" ? "Deliver to" : "Entregar en"}:</span>
      <select
        value={index}
        onChange={(e) => {
          const value = Number(e.target.value);
          setIndex(value);
          localStorage.setItem("yahi-zone", String(value));
        }}
        className={cn("cursor-pointer appearance-none bg-transparent font-medium underline-offset-2 hover:underline focus:outline-none", onCopper ? "text-white dark:text-ink" : "text-ink dark:text-white")}
        aria-label={locale === "es" ? "Elige tu provincia" : "Choose your province"}
      >
        {provinces.map((p, i) => (
          <option key={pick(p.name, "es")} value={i} className="text-ink">
            {pick(p.name, locale)}
          </option>
        ))}
      </select>
      <span className={cn("hidden text-[10px] md:inline", onCopper ? "text-white/80 dark:text-ink/75" : "text-muted dark:text-white/55")}>
        {province.fee === 0 ? tr(ui.common.free, locale) : `$${province.fee}`} · {daysLabel(province.days, locale)}
      </span>
    </label>
  );
}
