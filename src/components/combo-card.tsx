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
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-[0_24px_60px_-28px_rgba(194,24,91,.35)] dark:border-white/10 dark:bg-[#171717]">
      <span aria-hidden className="absolute inset-x-0 top-0 z-10 h-1 bg-copper" />
      <LocalLink href={`/combos#${combo.slug}`} aria-label={name} className="relative block overflow-hidden">
        {combo.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={combo.imageUrl} alt={name} loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <Artwork icon={combo.icon} tone={combo.tone} label={name} className="aspect-[16/10] w-full transition duration-500 group-hover:scale-[1.03]" />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" aria-hidden />
      </LocalLink>
      <div className="flex flex-1 flex-col gap-2 p-5">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-copper">
          <Package className="h-3 w-3" aria-hidden /> {tr(ui.common.includes, locale)} {combo.items.length} {tr(ui.common.items, locale)}
        </span>
        <h3 className="font-serif text-xl text-ink dark:text-white">{name}</h3>
        <p className="text-xs leading-relaxed text-muted dark:text-white/55">{pick(combo.description, locale)}</p>
        <ul className="mt-1 space-y-1 text-xs text-muted dark:text-white/50">
          {combo.items.slice(0, 3).map((it) => <li key={pick(it, "es")} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-copper" />{pick(it, locale)}</li>)}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <span className="text-[10px] uppercase tracking-wide text-muted dark:text-white/55">{tr(ui.common.from, locale)}</span>
            <p className="font-serif text-xl text-ink dark:text-white">{formatPrice(combo.prices.essential)}</p>
          </div>
          <AddToCart locale={locale} item={{ key: `combo-${combo.id}`, id: combo.id, kind: "combo", slug: combo.slug, name, price: combo.prices.special, tier: tr(ui.combos.special, locale) }} />
        </div>
      </div>
    </article>
  );
}
