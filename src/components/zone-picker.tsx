"use client";

import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { provinces } from "@/data/zones";
import { pick, ui, tr } from "@/lib/i18n";
import { useLocale } from "@/components/locale";
import { cn } from "@/lib/utils";

export function ZonePicker({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const saved = Number(localStorage.getItem("yahi-zone") ?? "0");
    if (saved >= 0 && saved < provinces.length) setIndex(saved);
  }, []);

  const province = provinces[index];

  return (
    <label className={cn("inline-flex items-center gap-1.5 text-xs text-ink/70 dark:text-white/70", compact && "text-[11px]")}>
      <MapPin className="h-3.5 w-3.5 text-champagne" aria-hidden />
      <span className="hidden sm:inline">{tr(ui.common.address, locale) === "Address" ? "Deliver to" : "Entregar en"}:</span>
      <select
        value={index}
        onChange={(e) => {
          const value = Number(e.target.value);
          setIndex(value);
          localStorage.setItem("yahi-zone", String(value));
        }}
        className="cursor-pointer appearance-none bg-transparent font-medium text-ink underline-offset-2 hover:underline focus:outline-none dark:text-white"
        aria-label={locale === "es" ? "Elige tu provincia" : "Choose your province"}
      >
        {provinces.map((p, i) => (
          <option key={pick(p.name, "es")} value={i} className="text-ink">
            {pick(p.name, locale)}
          </option>
        ))}
      </select>
      <span className="hidden text-[10px] text-muted md:inline dark:text-white/40">
        {province.fee === 0 ? tr(ui.common.free, locale) : `$${province.fee}`} · {province.days} {province.days === 1 ? (locale === 'es' ? 'día' : 'day') : tr(ui.common.days, locale)}
      </span>
    </label>
  );
}
