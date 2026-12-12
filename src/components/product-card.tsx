import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/data";
import { Artwork } from "@/components/artwork";
import { LocalLink } from "@/components/locale";
import { AddToCart } from "@/components/add-to-cart";
import { WishButton } from "@/components/wish-button";
import { Stars } from "@/components/ui";
import { discountPct, formatPrice } from "@/lib/utils";
import { pick, ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { imgProps } from "@/lib/img";

export function ProductCard({ product, locale, variant = "default" }: { product: Product; locale: Locale; variant?: "default" | "feature" }) {
  const name = pick(product.name, locale);
  const off = discountPct(product.price, product.compareAt);
  const isNew = Date.now() - new Date(product.createdAt).getTime() < 1000 * 60 * 60 * 24 * 45;
  const feature = variant === "feature";

  return (
    <article data-reveal className={cn("tarjeta-rosa group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised")}>
      <div className="relative">
        <LocalLink href={`/producto/${product.slug}`} aria-label={name} className="block overflow-hidden">
          {product.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img {...imgProps(product.imageUrl, "(min-width: 1024px) 25vw, 50vw")} alt={name} loading="lazy" className={cn("w-full object-cover transition duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]", "aspect-[4/5]")} />
          ) : (
            <Artwork icon={product.icon} tone={product.tone} label={name} className={cn("w-full transition duration-500 [@media(hover:hover)]:group-hover:scale-[1.03]", "aspect-[4/5]")} />
          )}
        </LocalLink>
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {off > 0 && <span className="tag bg-mauve-deep text-ivory">{locale === "es" ? "Oferta" : "Sale"} -{off}%</span>}
          {isNew && off === 0 && <span className="tag bg-clay text-primary-dark dark:bg-mauve/20 dark:text-champagne">{tr(ui.common.new, locale)}</span>}
          {product.stock <= 8 && product.stock > 0 && (
            <span className="tag inline-flex bg-clay/90 text-forest max-[380px]:hidden dark:bg-clay/20 dark:text-ivory">{tr(ui.common.stockLeft, locale)} {product.stock}</span>
          )}
        </div>
        <WishButton slug={product.slug} locale={locale} className="absolute right-3 top-3" />
      </div>

      <div className={cn("flex flex-1 flex-col gap-1.5 p-3.5 sm:p-4", feature && "sm:justify-center sm:p-6")}>
        <div className="flex items-center justify-between gap-2">
          <span className="whitespace-nowrap text-xs uppercase tracking-[0.16em] text-muted dark:text-ivory/60">{product.code}</span>
          <span className="inline-flex items-center gap-1 text-xs text-muted dark:text-ivory/50">
            {product.reviews > 0 ? <><Stars rating={product.rating} /> {product.rating}</> : tr(ui.common.new, locale)}
          </span>
        </div>
        <h3 className={cn("line-clamp-3 font-serif leading-snug text-ink dark:text-ivory", feature ? "text-xl sm:text-2xl" : "text-base sm:text-[1.1rem]")}>
          <LocalLink href={`/producto/${product.slug}`} className="transition hover:text-mauve-deep dark:hover:text-champagne">{name}</LocalLink>
        </h3>
        <p className={cn("line-clamp-2 text-xs leading-relaxed text-muted dark:text-ivory/55", !feature && "hidden sm:block")}>{pick(product.short, locale)}</p>
        {feature && (
          <>
            <p className="mt-1 line-clamp-4 text-sm leading-relaxed text-muted dark:text-ivory/60">{pick(product.description, locale)}</p>
            {product.contents.es && (
              <ul className="mt-3 space-y-1.5 border-t border-line pt-3 text-xs text-muted dark:border-ivory/10 dark:text-ivory/55">
                {pick(product.contents, locale).split(",").slice(0, 4).map((line) => (
                  <li key={line} className="flex items-start gap-2"><span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-mauve" aria-hidden />{line.trim()}</li>
                ))}
              </ul>
            )}
          </>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-2 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className={cn("font-serif tabular-nums", feature ? "text-2xl" : "text-xl", off > 0 ? "text-mauve-deep dark:text-champagne" : "text-ink dark:text-ivory")}>{formatPrice(product.price)}</span>
            {product.compareAt && <span className="text-xs tabular-nums text-muted line-through dark:text-ivory/60">{formatPrice(product.compareAt)}</span>}
          </div>
          <div className={cn(!feature && "sm:translate-y-1 sm:opacity-0 sm:transition sm:duration-300 group-hover:sm:translate-y-0 group-hover:sm:opacity-100 group-focus-within:sm:translate-y-0 group-focus-within:sm:opacity-100")}>
            <AddToCart locale={locale} className="min-h-11 w-full whitespace-nowrap px-3 py-2 text-xs sm:w-auto" mobileLabel={tr(ui.common.add, locale)} item={{ key: `product-${product.id}`, id: product.id, kind: "product", slug: product.slug, name, price: product.price, image: product.imageUrl }} />
          </div>
        </div>
        <LocalLink href={`/producto/${product.slug}`} className="mt-1 hidden items-center gap-1 text-xs font-medium text-mauve-deep transition hover:text-forest sm:inline-flex dark:text-champagne">
          {tr(ui.common.view, locale)} <ArrowUpRight className="h-3 w-3" aria-hidden />
        </LocalLink>
      </div>
    </article>
  );
}
