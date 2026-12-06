import { AlertCircle, ArrowUpRight } from "lucide-react";
import type { Product } from "@/data";
import { Artwork } from "@/components/artwork";
import { LocalLink } from "@/components/locale";
import { AddToCart } from "@/components/add-to-cart";
import { WishButton } from "@/components/wish-button";
import { Stars } from "@/components/ui";
import { discountPct, formatPrice } from "@/lib/utils";
import { pick, ui, tr, type Locale } from "@/lib/i18n";

export function ProductCard({ product, locale }: { product: Product; locale: Locale }) {
  const name = pick(product.name, locale);
  const off = discountPct(product.price, product.compareAt);
  return (
    <article data-reveal className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-1 hover:border-orchid/25 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised">
      <span aria-hidden className="absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-champagne/80 to-transparent" />
      <div className="relative">
        <LocalLink href={`/producto/${product.slug}`} aria-label={name} className="block overflow-hidden">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={name} loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-700 [@media(hover:hover)]:group-hover:scale-[1.05]" />
          ) : (
            <Artwork icon={product.icon} tone={product.tone} label={name} className="aspect-[4/5] w-full transition duration-700 [@media(hover:hover)]:group-hover:scale-[1.05]" />
          )}
        </LocalLink>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {off > 0 && <span className="rounded-full bg-coral px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ivory shadow-sm">-{off}%</span>}
          {product.stock <= 8 && product.stock > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FCE9E5] px-2.5 py-1 text-[10px] font-semibold text-coral shadow-sm dark:bg-coral/15">
              <AlertCircle className="h-3 w-3" aria-hidden /> {tr(ui.common.stockLeft, locale)} {product.stock}
            </span>
          )}
        </div>
        <WishButton slug={product.slug} locale={locale} className="absolute right-3 top-3" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" aria-hidden />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-[0.14em] text-muted dark:text-ivory/45">{product.code}</span>
          <span className="inline-flex items-center gap-1 text-[10px] text-muted dark:text-ivory/50">
            {product.reviews > 0 ? <><Stars rating={product.rating} /> {product.rating}</> : tr(ui.common.new, locale)}
          </span>
        </div>
        <h3 className="line-clamp-2 font-serif text-base leading-snug text-ink sm:text-[1.15rem] dark:text-ivory">
          <LocalLink href={`/producto/${product.slug}`} className="transition hover:text-orchid dark:hover:text-champagne">{name}</LocalLink>
        </h3>
        <p className="hidden line-clamp-2 text-xs leading-relaxed text-muted sm:block dark:text-ivory/55">{pick(product.short, locale)}</p>
        <div className="mt-auto flex flex-col gap-2 pt-1 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-serif text-xl tabular-nums text-ink sm:text-[1.35rem] dark:text-ivory">{formatPrice(product.price)}</span>
            {product.compareAt && <span className="text-[11px] tabular-nums text-muted line-through dark:text-ivory/45">{formatPrice(product.compareAt)}</span>}
          </div>
          <div className="sm:translate-y-1 sm:opacity-0 sm:transition sm:duration-300 group-hover:sm:translate-y-0 group-hover:sm:opacity-100 group-focus-within:sm:translate-y-0 group-focus-within:sm:opacity-100">
            <AddToCart locale={locale} className="min-h-10 w-full whitespace-nowrap px-3 py-2 text-xs sm:w-auto" mobileLabel={tr(ui.common.add, locale)} item={{ key: `product-${product.id}`, id: product.id, kind: "product", slug: product.slug, name, price: product.price }} />
          </div>
        </div>
        <LocalLink href={`/producto/${product.slug}`} className="mt-0.5 hidden items-center gap-1 text-[11px] font-medium text-orchid transition hover:text-orchid-hover sm:inline-flex dark:text-champagne">
          {tr(ui.common.view, locale)} <ArrowUpRight className="h-3 w-3" aria-hidden />
        </LocalLink>
      </div>
    </article>
  );
}
