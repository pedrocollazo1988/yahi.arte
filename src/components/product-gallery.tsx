"use client";

import { AnimatePresence, m } from "framer-motion";
import { useState } from "react";
import type { IconName, Tone } from "@/data";
import { Artwork } from "@/components/artwork";
import { WishButton } from "@/components/wish-button";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

type Image = { url: string; alt?: string | null };

export function ProductGallery({
  name, slug, locale, imageUrl, images = [], icon, tone, off
}: {
  name: string; slug: string; locale: Locale; imageUrl?: string | null; images?: Image[]; icon: IconName; tone: Tone; off: number;
}) {
  const all = [...(imageUrl ? [{ url: imageUrl, alt: name }] : []), ...images].filter((image, index, list) => image.url && list.findIndex((item) => item.url === image.url) === index);
  const [selected, setSelected] = useState(0);
  const current = all[selected];

  return (
    <div>
      <div className="group relative overflow-hidden rounded-[2rem] border border-line/70 bg-paper shadow-soft dark:border-ivory/10 dark:bg-paper/5">
        <AnimatePresence mode="wait" initial={false}>
          <m.div
            key={current?.url ?? "artwork"}
            initial={{ opacity: 0.35, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          >
            {current?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={current.url} alt={current.alt || name} className="aspect-square w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
            ) : (
              <Artwork icon={icon} tone={tone} label={name} className="aspect-square w-full transition duration-700 group-hover:scale-[1.03]" />
            )}
          </m.div>
        </AnimatePresence>
        {off > 0 && <span className="absolute left-4 top-4 rounded-full bg-coral px-3 py-1 text-xs font-bold text-ivory">-{off}%</span>}
        <WishButton slug={slug} locale={locale} className="absolute right-4 top-4 h-11 w-11" />
      </div>

      {all.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2.5" role="tablist" aria-label={locale === "es" ? "Imágenes del producto" : "Product images"}>
          {all.slice(0, 5).map((image, index) => (
            <button
              key={image.url}
              type="button"
              role="tab"
              aria-selected={selected === index}
              aria-label={`${locale === "es" ? "Ver imagen" : "View image"} ${index + 1}`}
              onClick={() => setSelected(index)}
              className={cn("overflow-hidden rounded-xl border bg-paper p-0.5 transition dark:bg-night-raised", selected === index ? "border-orchid ring-2 ring-orchid/15" : "border-line hover:border-orchid/50 dark:border-ivory/10")}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="" loading="lazy" className="aspect-square w-full rounded-lg object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
