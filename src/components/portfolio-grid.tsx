"use client";

import { useState } from "react";
import { Artwork } from "@/components/artwork";
import type { IconName, Tone } from "@/data";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Item = { id: string; title: string; type: string; style: string; color: string; icon: IconName; tone: Tone; imageUrl?: string | null };

export function PortfolioGrid({ items, locale }: { items: Item[]; locale: Locale }) {
  const [type, setType] = useState("");
  const types = Array.from(new Set(items.map((i) => i.type)));
  const list = type ? items.filter((i) => i.type === type) : items;
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setType("")} className={cn("rounded-full border px-4 py-1.5 text-xs transition", !type ? "border-copper bg-copper-solid text-white" : "border-ink/15 text-ink/70 hover:border-copper dark:border-white/15 dark:text-white/60")}>{tr(ui.portfolio.all, locale)}</button>
        {types.map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} className={cn("rounded-full border px-4 py-1.5 text-xs capitalize transition", type === t ? "border-copper bg-copper-solid text-white" : "border-ink/15 text-ink/70 hover:border-copper dark:border-white/15 dark:text-white/60")}>{t}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-ink/15 p-10 text-center text-sm text-muted dark:border-white/15 dark:text-white/55">{tr(ui.common.noResults, locale)}</p>
      ) : (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((item) => (
          <figure key={item.id} className="group overflow-hidden rounded-2xl border border-ink/8 bg-white dark:border-white/10 dark:bg-[#171717]">
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.imageUrl} alt={item.title} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
            ) : (
              <Artwork icon={item.icon} tone={item.tone} label={item.title} className="aspect-square w-full transition duration-500 group-hover:scale-105" />
            )}
            <figcaption className="p-4">
              <p className="font-serif text-lg text-ink dark:text-white">{item.title}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted dark:text-white/55">{item.style} · {item.color}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      )}
    </>
  );
}
