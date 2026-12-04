import type { Metadata } from "next";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { budgetTiers, occasions, recipients } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { ProductCard } from "@/components/product-card";
import { LogoWatermark } from "@/components/logo-watermark";
import { JsonLd } from "@/components/json-ld";
import { cn, formatPrice } from "@/lib/utils";
import { getStoreCategories, getStoreProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Catálogo de regalos" : "Gift catalogue",
    description: loc === "es"
      ? "Explora flores, chocolates, peluches, cestas y combos. Filtra por ocasión, destinatario y presupuesto."
      : "Browse flowers, chocolates, plush toys, hampers and gift sets. Filter by occasion, recipient and budget.",
    locale: loc,
    path: `/${loc}/catalogo`
  });
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function CatalogPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const sp = await searchParams;
  const [products, categories] = await Promise.all([getStoreProducts(), getStoreCategories()]);
  const q = (one(sp.q) ?? "").trim().toLowerCase();
  const categoria = one(sp.categoria) ?? "";
  const ocasion = one(sp.ocasion) ?? "";
  const destinatario = one(sp.destinatario) ?? "";
  const max = Number(one(sp.max) ?? 0);
  const sort = one(sp.sort) ?? "nuevo";

  let list = products.filter((p) => {
    if (q && !(`${pick(p.name, locale)} ${pick(p.name, "es")} ${p.tags.join(" ")} ${p.code}`.toLowerCase().includes(q))) return false;
    if (categoria && p.category !== categoria) return false;
    if (ocasion && !p.occasions.includes(ocasion)) return false;
    if (destinatario && !p.recipients.includes(destinatario)) return false;
    if (max && p.price > max) return false;
    return true;
  });

  list = [...list].sort((a, b) => {
    if (sort === "precio-asc") return a.price - b.price;
    if (sort === "precio-desc") return b.price - a.price;
    if (sort === "popular") return b.reviews - a.reviews;
    return b.createdAt.localeCompare(a.createdAt);
  });

  const current: Record<string, string> = {};
  if (q) current.q = q;
  if (categoria) current.categoria = categoria;
  if (ocasion) current.ocasion = ocasion;
  if (destinatario) current.destinatario = destinatario;
  if (max) current.max = String(max);
  if (sort !== "nuevo") current.sort = sort;

  const build = (patch: Record<string, string | undefined>) => {
    const next = { ...current, ...patch };
    Object.keys(next).forEach((k) => { if (!next[k]) delete next[k]; });
    const qs = new URLSearchParams(next as Record<string, string>).toString();
    return `/catalogo${qs ? `?${qs}` : ""}`;
  };

  const hasFilters = Boolean(q || categoria || ocasion || destinatario || max);
  const activeCategory = categories.find((c) => c.slug === categoria);
  const title = activeCategory ? pick(activeCategory.name, locale) : tr(ui.catalog.title, locale);

  return (
    <>
      <JsonLd data={jsonLdBreadcrumb([
        { name: tr(ui.nav.home, locale), path: `/${locale}` },
        { name: tr(ui.catalog.title, locale), path: `/${locale}/catalogo` }
      ])} />

      <div className="relative overflow-hidden border-b border-ink/8 bg-white py-10 dark:border-white/10 dark:bg-[#111111]">
        <LogoWatermark className="right-0 top-1/2 h-36 -translate-y-1/2 sm:h-56 lg:h-72" />
        <Container className="relative">
          <nav aria-label="Breadcrumb" className="text-xs text-muted dark:text-white/50">
            <LocalLink href="/" className="hover:text-copper">{tr(ui.nav.home, locale)}</LocalLink> <span aria-hidden>/</span> <span className="text-ink dark:text-white">{tr(ui.catalog.title, locale)}</span>
          </nav>
          <h1 className="mt-3 font-serif text-3xl text-ink sm:text-4xl dark:text-white">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted dark:text-white/60">{tr(ui.catalog.subtitle, locale)}</p>
          <form action={`/${locale}/catalogo`} className="mt-6 flex max-w-xl items-center gap-2 rounded-full border border-ink/15 bg-ivory px-4 py-2 dark:border-white/15 dark:bg-white/5">
            <Search className="h-4 w-4 text-muted" aria-hidden />
            <input name="q" defaultValue={q} placeholder={tr(ui.common.searchPlaceholder, locale)} aria-label={tr(ui.catalog.searchLabel, locale)} className="w-full bg-transparent py-1.5 text-sm text-ink placeholder:text-muted focus:outline-none dark:text-white" />
            {categoria && <input type="hidden" name="categoria" value={categoria} />}
            {ocasion && <input type="hidden" name="ocasion" value={ocasion} />}
            {destinatario && <input type="hidden" name="destinatario" value={destinatario} />}
            {max ? <input type="hidden" name="max" value={max} /> : null}
            <button type="submit" className="rounded-full bg-copper-solid px-4 py-1.5 text-xs font-semibold text-white">{tr(ui.common.search, locale)}</button>
          </form>
        </Container>
      </div>

      <Container className="py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted dark:text-white/50"><strong className="text-ink dark:text-white">{list.length}</strong> {tr(ui.catalog.results, locale)}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted dark:text-white/50">{tr(ui.common.sortBy, locale)}:</span>
            {[
              { key: "nuevo", label: tr(ui.catalog.sortNewest, locale) },
              { key: "popular", label: tr(ui.catalog.sortPopular, locale) },
              { key: "precio-asc", label: tr(ui.catalog.sortPriceAsc, locale) },
              { key: "precio-desc", label: tr(ui.catalog.sortPriceDesc, locale) }
            ].map((s) => (
              <LocalLink key={s.key} href={build({ sort: s.key === "nuevo" ? undefined : s.key })}
                className={cn("rounded-full border px-3 py-1.5 transition", sort === s.key ? "border-copper bg-copper-solid text-white" : "border-ink/15 text-ink/70 hover:border-copper dark:border-white/15 dark:text-white/60")}>
                {s.label}
              </LocalLink>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="space-y-6">
            <div className="flex items-center justify-between lg:hidden">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-ink dark:text-white"><SlidersHorizontal className="h-4 w-4" /> {tr(ui.common.filters, locale)}</span>
              {hasFilters && <LocalLink href="/catalogo" className="inline-flex items-center gap-1 text-xs text-copper"><X className="h-3 w-3" /> {tr(ui.common.clearFilters, locale)}</LocalLink>}
            </div>

            <FilterGroup title={tr(ui.common.category, locale)}>
              <FilterItem href={build({ categoria: undefined })} active={!categoria}>{tr(ui.catalog.allCategories, locale)}</FilterItem>
              {categories.map((c) => <FilterItem key={c.slug} href={build({ categoria: c.slug })} active={categoria === c.slug}>{pick(c.name, locale)}</FilterItem>)}
            </FilterGroup>

            <FilterGroup title={tr(ui.common.occasion, locale)}>
              <FilterItem href={build({ ocasion: undefined })} active={!ocasion}>{tr(ui.catalog.allOccasions, locale)}</FilterItem>
              {occasions.map((o) => <FilterItem key={o.slug} href={build({ ocasion: o.slug })} active={ocasion === o.slug}>{pick(o.name, locale)}</FilterItem>)}
            </FilterGroup>

            <FilterGroup title={tr(ui.common.recipient, locale)}>
              <FilterItem href={build({ destinatario: undefined })} active={!destinatario}>{tr(ui.catalog.allRecipients, locale)}</FilterItem>
              {recipients.map((r) => <FilterItem key={r.slug} href={build({ destinatario: r.slug })} active={destinatario === r.slug}>{pick(r.name, locale)}</FilterItem>)}
            </FilterGroup>

            <FilterGroup title={tr(ui.common.budget, locale)}>
              <FilterItem href={build({ max: undefined })} active={!max}>{tr(ui.common.all, locale)}</FilterItem>
              {budgetTiers.map((b) => <FilterItem key={b} href={build({ max: String(b) })} active={max === b}>{tr(ui.common.upTo, locale)} {formatPrice(b)}</FilterItem>)}
            </FilterGroup>

            {hasFilters && <LocalLink href="/catalogo" className="inline-flex items-center gap-1 text-xs font-medium text-copper"><X className="h-3 w-3" /> {tr(ui.common.clearFilters, locale)}</LocalLink>}
          </aside>

          <div>
            {list.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-ink/15 p-12 text-center dark:border-white/15">
                <p className="font-serif text-xl text-ink dark:text-white">{tr(ui.common.noResults, locale)}</p>
                <ButtonLink href="/catalogo" variant="outline" className="mt-4">{tr(ui.common.clearFilters, locale)}</ButtonLink>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {list.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
              </div>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-copper">{title}</h2>
      <ul className="space-y-1">{children}</ul>
    </div>
  );
}

function FilterItem({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <li>
      <LocalLink href={href} className={cn("block rounded-lg px-2 py-1.5 text-sm transition", active ? "bg-copper/10 font-medium text-copper" : "text-ink/70 hover:bg-ink/5 hover:text-ink dark:text-white/60 dark:hover:bg-white/5 dark:hover:text-white")}>
        {children}
      </LocalLink>
    </li>
  );
}
