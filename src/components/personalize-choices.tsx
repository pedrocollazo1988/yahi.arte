"use client";

import type { Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { OWN_PHRASE, type PersonalizationChoice, type PersonalizationOptions } from "@/lib/personalization";

const field = "mt-1 w-full rounded-btn border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/30 dark:border-ivory/15 dark:bg-night dark:text-ivory";

/** Color, Frase, Diseño y Temática: todo opcional; sin elegir, lo decide el equipo. */
export function PersonalizeChoices({ locale, options, value, onChange, compact = false, className }: {
  locale: Locale;
  options: PersonalizationOptions;
  value: PersonalizationChoice;
  onChange: (next: PersonalizationChoice) => void;
  compact?: boolean;
  className?: string;
}) {
  const es = locale === "es";
  const set = (key: keyof PersonalizationChoice, next: string) => onChange({ ...value, [key]: next });
  const any = es ? "A elección de Yahi@rte" : "Let Yahi@rte choose";
  const rows: { key: "color" | "phrase" | "design" | "theme"; label: string; items: string[] }[] = [
    { key: "color", label: es ? "Color" : "Colour", items: options.colors },
    { key: "phrase", label: es ? "Frase" : "Phrase", items: options.phrases },
    { key: "design", label: es ? "Diseño" : "Design", items: options.designs },
    { key: "theme", label: es ? "Temática" : "Theme", items: options.themes }
  ];
  return (
    <div className={cn("grid gap-3", compact ? "grid-cols-2" : "sm:grid-cols-2", className)}>
      {rows.map((row) => (
        <label key={row.key} className="block text-xs text-muted dark:text-ivory/60">
          {row.label}
          <select value={value[row.key]} onChange={(e) => set(row.key, e.target.value)} className={cn(field, compact && "py-2 text-xs")}>
            <option value="">{any}</option>
            {row.items.map((item) => <option key={item} value={item}>{item}</option>)}
            {row.key === "phrase" && <option value={OWN_PHRASE}>{es ? "Escribir mi frase…" : "Write my own…"}</option>}
          </select>
        </label>
      ))}
      {value.phrase === OWN_PHRASE && (
        <label className={cn("block text-xs text-muted dark:text-ivory/60", compact ? "col-span-2" : "sm:col-span-2")}>
          {es ? "Tu frase" : "Your phrase"}
          <input value={value.customPhrase} onChange={(e) => set("customPhrase", e.target.value.slice(0, 80))} maxLength={80} placeholder={es ? "Ej.: ¡Felices 30, Ana!" : "E.g. Happy 30th, Ana!"} className={cn(field, compact && "py-2 text-xs")} />
        </label>
      )}
    </div>
  );
}
