import { ArrowUpRight } from "lucide-react";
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
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-card transition hover:-translate-y-1 hover:shadow-[0_24px_60px_-28px_rgba(194,24,91,.38)] dark:border-white/10 dark:bg-[#171717]">
      <span aria-hidden className="absolute inset-x-0 top-0 z-10 h-1 bg-copper" />
      <div className="relative">
        <LocalLink href={`/producto/${product.slug}`} aria-label={name}>
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.imageUrl} alt={name} loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
          ) : (
            <Artwork icon={product.icon} tone={product.tone} label={name} className="aspect-[4/5] w-full transition duration-500 group-hover:scale-[1.02]" />
          )}
        </LocalLink>
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {off > 0 && <span className="rounded-full bg-copper-solid px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">-{off}% {tr(ui.common.offer, locale)}</span>}
          {product.stock <= 8 && product.stock > 0 && <span className="rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-copper-dark shadow-sm dark:bg-black/50">{tr(ui.common.stockLeft, locale)} {product.stock} {tr(ui.common.stockLeftEnd, locale)}</span>}
        </div>
        <WishButton slug={product.slug} locale={locale} className="absolute right-3 top-3" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/30 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" aria-hidden />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted dark:text-white/55">{product.code}</span>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted dark:text-white/50">
            {product.reviews > 0 ? <><Stars rating={product.rating} /> {product.rating}</> : tr(ui.common.new, locale)}
          </span>
        </div>
        <h3 className="font-serif text-lg leading-snug text-ink dark:text-white">
          <LocalLink href={`/producto/${product.slug}`} className="hover:text-copper">{name}</LocalLink>
        </h3>
        <p className="line-clamp-2 text-xs leading-relaxed text-muted dark:text-white/55">{pick(product.short, locale)}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <div>
            <span className="font-serif text-xl text-ink dark:text-white">{formatPrice(product.price)}</span>
            {product.compareAt && <span className="ml-1.5 text-xs text-muted line-through dark:text-white/55">{formatPrice(product.compareAt)}</span>}
          </div>
          <AddToCart locale={locale} className="whitespace-nowrap px-3 py-2 text-xs" item={{ key: `product-${product.id}`, id: product.id, kind: "product", slug: product.slug, name, price: product.price }} />
        </div>
        <LocalLink href={`/producto/${product.slug}`} className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-copper">
          {tr(ui.common.view, locale)} <ArrowUpRight className="h-3 w-3" aria-hidden />
        </LocalLink>
      </div>
    </article>
  );
}
