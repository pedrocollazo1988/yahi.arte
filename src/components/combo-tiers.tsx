"use client";

import { useState } from "react";
import { AddToCart } from "@/components/add-to-cart";
import { PersonalizeChoices } from "@/components/personalize-choices";
import { ui, tr, type Locale } from "@/lib/i18n";
import { emptyChoice, personalizationNote, type PersonalizationOptions } from "@/lib/personalization";
import { formatPrice } from "@/lib/utils";

type Tier = { key: "essential" | "special" | "premium"; label: string };

/** Niveles del combo con la elección de Color, Frase, Diseño y Temática antes de añadir. */
export function ComboTiers({ locale, combo, tiers, options }: {
  locale: Locale;
  combo: { id: string; slug: string; name: string; image?: string; prices: Record<Tier["key"], number> };
  tiers: Tier[];
  options: PersonalizationOptions;
}) {
  const [choice, setChoice] = useState(emptyChoice);
  const note = personalizationNote(choice);
  return (
    <>
      <details className="group mt-4 rounded-btn border border-line px-3 py-2 dark:border-ivory/10">
        <summary className="cursor-pointer list-none text-sm font-semibold text-ink marker:hidden dark:text-ivory">
          {locale === "es" ? "Personalizar: color, frase, diseño y temática" : "Personalise: colour, phrase, design and theme"}
          <span className="ml-1 text-primary group-open:hidden">+</span>
        </summary>
        <PersonalizeChoices locale={locale} options={options} value={choice} onChange={setChoice} className="mt-3 pb-1" />
      </details>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {tiers.map((t) => (
          <div key={t.key} className="border border-line p-3 text-center dark:border-ivory/10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mauve-deep dark:text-champagne">{t.label}</p>
            <p className="mt-1 font-serif text-xl text-ink dark:text-ivory">{formatPrice(combo.prices[t.key])}</p>
            <AddToCart locale={locale} className="mt-2 w-full px-3 py-2 text-xs" label={tr(ui.common.addToCart, locale)}
              item={{ key: `combo-${combo.id}-${t.key}-${note}`.slice(0, 160), id: combo.id, kind: "combo", slug: combo.slug, name: `${combo.name} · ${t.label}`, price: combo.prices[t.key], tier: t.label, tierKey: t.key, image: combo.image, note: note || undefined }} />
          </div>
        ))}
      </div>
    </>
  );
}
