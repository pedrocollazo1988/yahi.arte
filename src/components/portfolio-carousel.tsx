"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import type { IconName, Tone } from "@/data";
import { LocalLink } from "@/components/locale";
import { pick, type Locale } from "@/lib/i18n";
import { portfolioFallbackImage } from "@/lib/page-images";
import { imgProps } from "@/lib/img";

type Item = { id: string; title: { es: string; en: string }; imageUrl?: string | null; icon: IconName; tone: Tone };

export function PortfolioCarousel({ items, locale }: { items: Item[]; locale: Locale }) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: -1 | 1) => {
    const node = rail.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.min(node.clientWidth * 0.8, 520), behavior: "smooth" });
  };

  return (
    <div>
      <div ref={rail} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2" data-lenis-prevent>
        {items.map((item, index) => (
          <LocalLink key={item.id} href="/portafolio" className="group relative min-w-[78%] snap-start overflow-hidden rounded-card border border-line/70 shadow-card sm:min-w-[calc(50%-0.375rem)] lg:min-w-[calc(25%-0.5625rem)] dark:border-ivory/10">
            {item.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...imgProps(item.imageUrl, "(min-width: 1024px) 25vw, 70vw")} alt={pick(item.title, locale)} loading="lazy" className="aspect-[4/5] w-full photo-warm object-cover transition duration-700 group-hover:scale-105" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img {...imgProps(portfolioFallbackImage(index), "(min-width: 1024px) 25vw, 70vw")} alt={pick(item.title, locale)} loading="lazy" className="aspect-[4/5] w-full photo-warm object-cover transition duration-700 group-hover:scale-105" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-plum-deep/80 via-plum/10 to-transparent" />
            <p className="absolute bottom-4 left-4 right-4 font-serif text-lg text-ivory">{pick(item.title, locale)}</p>
          </LocalLink>
        ))}
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={() => move(-1)} aria-label={locale === "es" ? "Galería anterior" : "Previous gallery"} className="grid h-11 w-11 place-items-center rounded-btn border border-line bg-paper text-ink transition hover:border-forest/40 hover:text-forest dark:border-ivory/15 dark:bg-night-raised dark:text-ivory"><ChevronLeft className="h-4 w-4" /></button>
        <button type="button" onClick={() => move(1)} aria-label={locale === "es" ? "Galería siguiente" : "Next gallery"} className="grid h-11 w-11 place-items-center rounded-btn border border-line bg-paper text-ink transition hover:border-forest/40 hover:text-forest dark:border-ivory/15 dark:bg-night-raised dark:text-ivory"><ChevronRight className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
