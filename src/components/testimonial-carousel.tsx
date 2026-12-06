"use client";

import { ChevronLeft, ChevronRight, Globe, Quote, Star } from "lucide-react";
import { useRef } from "react";
import { Stars } from "@/components/ui";
import { pick, type Locale } from "@/lib/i18n";

type Item = {
  id: string;
  name: string;
  quote: { es: string; en: string };
  rating: number;
  event: { es: string; en: string };
  source: string;
  relativeTime?: string | null;
  avatarUrl?: string | null;
};

export function TestimonialCarousel({ items, locale, google }: { items: Item[]; locale: Locale; google?: { rating?: number | null; total?: number | null; mapsUrl?: string | null } | null }) {
  const rail = useRef<HTMLDivElement>(null);
  const move = (direction: -1 | 1) => {
    const node = rail.current;
    if (!node) return;
    node.scrollBy({ left: direction * Math.min(node.clientWidth * 0.82, 460), behavior: "smooth" });
  };

  return (
    <div>
      {google?.rating ? (
        <div className="mb-7 flex flex-wrap items-center justify-center gap-3 text-sm text-muted dark:text-ivory/60">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-paper px-3.5 py-1.5 shadow-card dark:border-ivory/10 dark:bg-ivory/5">
            <Star className="h-4 w-4 fill-champagne-deep text-champagne-deep" /> {google.rating.toFixed(1)}
            {google.total ? <span className="text-xs">({google.total} {locale === "es" ? "reseñas" : "reviews"})</span> : null}
          </span>
          {google.mapsUrl && <a href={google.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-mauve-deep hover:underline dark:text-champagne">{locale === "es" ? "Ver en Google" : "View on Google"}</a>}
        </div>
      ) : null}

      <div className="relative">
        <div ref={rail} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2" data-lenis-prevent>
          {items.map((t) => (
            <figure key={t.id} className="relative min-w-[84%] snap-start rounded-card border border-line bg-paper p-6 shadow-card sm:min-w-[calc(50%-0.5rem)] lg:min-w-[calc(33.333%-0.75rem)] dark:border-ivory/10 dark:bg-night-raised">
              <Quote className="absolute right-5 top-4 h-8 w-8 text-champagne/45" strokeWidth={1} aria-hidden />
              <Stars rating={t.rating} />
              <blockquote className="mt-3 font-serif text-lg leading-relaxed text-ink/85 dark:text-ivory/80">“{pick(t.quote, locale)}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-line/70 pt-4 text-xs text-muted dark:border-ivory/10 dark:text-ivory/50">
                {t.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={t.avatarUrl} alt="" loading="lazy" className="h-9 w-9 rounded-full object-cover" />
                ) : (
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-clay font-serif text-base font-semibold text-forest dark:bg-ivory/10 dark:text-champagne">{t.name.slice(0, 1)}</span>
                )}
                <span className="min-w-0">
                  <span className="block truncate font-semibold text-ink dark:text-ivory">{t.name}</span>
                  <span className="mt-0.5 flex items-center gap-1.5">
                    {t.source === "google" && <Globe className="h-3 w-3 text-champagne-deep" aria-hidden />}
                    {t.source === "google" ? `Google${t.relativeTime ? ` · ${t.relativeTime}` : ""}` : pick(t.event, locale)}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        {items.length > 3 && (
          <div className="mt-5 flex justify-center gap-2 lg:justify-end">
            <button type="button" onClick={() => move(-1)} aria-label={locale === "es" ? "Testimonio anterior" : "Previous testimonial"} className="grid h-11 w-11 place-items-center rounded-btn border border-line bg-paper text-ink transition hover:border-forest/40 hover:text-forest dark:border-ivory/15 dark:bg-night-raised dark:text-ivory">
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => move(1)} aria-label={locale === "es" ? "Testimonio siguiente" : "Next testimonial"} className="grid h-11 w-11 place-items-center rounded-btn border border-line bg-paper text-ink transition hover:border-forest/40 hover:text-forest dark:border-ivory/15 dark:bg-night-raised dark:text-ivory">
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
