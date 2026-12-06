"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { IconName, Tone } from "@/data";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { portfolioFallbackImage } from "@/lib/page-images";

type Item = { id: string; title: string; type: string; style: string; color: string; icon: IconName; tone: Tone; imageUrl?: string | null };

export function PortfolioGrid({ items, locale }: { items: Item[]; locale: Locale }) {
  const [type, setType] = useState("");
  const types = Array.from(new Set(items.map((i) => i.type)));
  const list = type ? items.filter((i) => i.type === type) : items;
  return (
    <>
      <div className="mb-6 flex flex-wrap gap-2">
        <button type="button" onClick={() => setType("")} className={cn("min-h-9 rounded-full border px-4 py-1.5 text-xs transition", !type ? "border-orchid bg-orchid text-ivory" : "border-line text-ink/70 hover:border-orchid hover:bg-orchid-soft/40 dark:border-ivory/15 dark:text-ivory/60")}>{tr(ui.portfolio.all, locale)}</button>
        {types.map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} className={cn("min-h-9 rounded-full border px-4 py-1.5 text-xs capitalize transition", type === t ? "border-orchid bg-orchid text-ivory" : "border-line text-ink/70 hover:border-orchid hover:bg-orchid-soft/40 dark:border-ivory/15 dark:text-ivory/60")}>{t}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="rounded-card border border-dashed border-line p-10 text-center text-sm text-muted dark:border-ivory/15 dark:text-ivory/55">{tr(ui.common.noResults, locale)}</p>
      ) : (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((item, index) => (
          <figure key={item.id} style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }} className="group animate-fade-in overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-1 hover:border-orchid/25 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised">
            <div className="relative overflow-hidden">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt={item.title} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={portfolioFallbackImage(index)} alt={item.title} loading="lazy" className="aspect-square w-full object-cover transition duration-700 group-hover:scale-105" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-transparent opacity-0 transition duration-500 group-hover:opacity-100" aria-hidden />
              <span className="absolute bottom-3 right-3 grid h-11 w-11 translate-y-2 place-items-center rounded-full bg-ivory/90 text-ink opacity-0 shadow-sm backdrop-blur transition duration-500 group-hover:translate-y-0 group-hover:opacity-100 dark:bg-night/70 dark:text-ivory">
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </span>
            </div>
            <figcaption className="p-4">
              <p className="font-serif text-xl text-ink dark:text-ivory">{item.title}</p>
              <p className="mt-0.5 text-[11px] uppercase tracking-wide text-muted dark:text-ivory/55">{item.style} · {item.color}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      )}
    </>
  );
}
