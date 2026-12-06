import { Package } from "lucide-react";
import type { Combo } from "@/data";
import { Artwork } from "@/components/artwork";
import { LocalLink } from "@/components/locale";
import { AddToCart } from "@/components/add-to-cart";
import { formatPrice } from "@/lib/utils";
import { pick, ui, tr, type Locale } from "@/lib/i18n";

export function ComboCard({ combo, locale }: { combo: Combo; locale: Locale }) {
  const name = pick(combo.name, locale);
  return (
    <article data-reveal className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-1 hover:border-orchid/25 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised">
      <span aria-hidden className="absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-champagne/80 to-transparent" />
      <LocalLink href={`/combos#${combo.slug}`} aria-label={name} className="relative block overflow-hidden">
        {combo.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={combo.imageUrl} alt={name} loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]" />
        ) : (
          <Artwork icon={combo.icon} tone={combo.tone} label={name} className="aspect-[16/10] w-full transition duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" aria-hidden />
      </LocalLink>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-orchid dark:text-champagne">
          <Package className="h-3 w-3" strokeWidth={1.5} aria-hidden /> {tr(ui.common.includes, locale)} {combo.items.length} {tr(ui.common.items, locale)}
        </span>
        <h3 className="font-serif text-[1.45rem] leading-tight text-ink dark:text-ivory">{name}</h3>
        <p className="text-sm leading-relaxed text-muted dark:text-ivory/55">{pick(combo.description, locale)}</p>
        <ul className="mt-1 space-y-1 text-xs text-muted dark:text-ivory/50">
          {combo.items.slice(0, 3).map((it) => <li key={pick(it, "es")} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-champagne" />{pick(it, locale)}</li>)}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <span className="text-[10px] uppercase tracking-wide text-muted dark:text-ivory/45">{tr(ui.common.from, locale)}</span>
            <p className="font-serif text-[1.45rem] tabular-nums text-ink dark:text-ivory">{formatPrice(combo.prices.essential)}</p>
          </div>
          <AddToCart locale={locale} className="min-h-11 px-3 py-2 text-xs" item={{ key: `combo-${combo.id}`, id: combo.id, kind: "combo", slug: combo.slug, name, price: combo.prices.special, tier: tr(ui.combos.special, locale) }} />
        </div>
      </div>
    </article>
  );
}
