"use client";

import { MapPin } from "lucide-react";
import { useEffect, useState } from "react";
import { daysLabel, tr, ui } from "@/lib/i18n";
import { useLocale } from "@/components/locale";
import { cn } from "@/lib/utils";

/** Municipios con envío activo (salen de las zonas activas del panel) y si hay recogida en el local. */
export type DeliveryArea = { name: string; fee: number; days: number };

export function ZonePicker({ areas = [], pickup = false, compact = false, onCopper = false }: { areas?: DeliveryArea[]; pickup?: boolean; compact?: boolean; onCopper?: boolean }) {
  const locale = useLocale();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const saved = Number(localStorage.getItem("yahi-zone") ?? "0");
    if (saved >= 0 && saved < areas.length) setIndex(saved);
  }, [areas.length]);

  const area = areas[index];
  const pickupText = locale === "es" ? "recogida gratis" : "free pickup";

  return (
    <label className={cn("inline-flex items-center gap-1.5 text-xs", compact && "text-[11px]", onCopper ? "text-ivory/90" : "text-ink/70 dark:text-ivory/70")}>
      <MapPin className={cn("h-3.5 w-3.5", onCopper ? "text-champagne" : "text-orchid")} aria-hidden />
      <span className="hidden sm:inline">{locale === "es" ? "Entregas en" : "Delivery in"}:</span>
      {areas.length > 1 ? (
        <select
          value={index}
          onChange={(e) => {
            const value = Number(e.target.value);
            setIndex(value);
            localStorage.setItem("yahi-zone", String(value));
          }}
          className={cn("cursor-pointer appearance-none bg-transparent font-medium underline-offset-2 hover:underline focus:outline-none", onCopper ? "text-ivory" : "text-ink dark:text-ivory")}
          aria-label={locale === "es" ? "Elige tu municipio" : "Choose your municipality"}
        >
          {areas.map((item, i) => (
            <option key={item.name} value={i} className="text-ink">{item.name}</option>
          ))}
        </select>
      ) : (
        <span className={cn("font-medium", onCopper ? "text-ivory" : "text-ink dark:text-ivory")}>{area?.name ?? "Artemisa"}</span>
      )}
      <span className={cn("text-[10px]", onCopper ? "text-ivory/70" : "text-muted dark:text-ivory/55")}>
        {area ? `${area.fee === 0 ? tr(ui.common.free, locale) : `$${area.fee}`} · ${daysLabel(area.days, locale)}` : ""}
        {pickup ? `${area ? " · " : ""}${pickupText}` : ""}
      </span>
    </label>
  );
}
