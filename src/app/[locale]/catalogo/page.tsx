import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { budgetTiers, occasions, recipients } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { Orchid } from "@/components/artwork";
import { LocalLink } from "@/components/locale";
import { ProductCard } from "@/components/product-card";
import { MobileFilterDrawer } from "@/components/mobile-filter-drawer";
import { JsonLd } from "@/components/json-ld";
import { cn, formatPrice } from "@/lib/utils";
import { getStoreCategories, getStoreProducts } from "@/lib/store";
import { getSiteSections, isPageEnabled } from "@/lib/content-store";
import { pageImage } from "@/lib/page-images";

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
  if (!(await isPageEnabled("catalog"))) notFound();
  const sp = await searchParams;
  const [products, categories, sections] = await Promise.all([getStoreProducts(), getStoreCategories(), getSiteSections("catalog")]);
  const hero = sections.find((section) => section.sectionKey === "hero");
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

      {hero?.visible !== false && <PageIntro
        showLogo
        locale={locale}
        eyebrow={pick(hero?.eyebrow ?? { es: "", en: "" }, locale) || tr(ui.catalog.title, locale)}
        title={title}
        text={pick(hero?.text ?? { es: "", en: "" }, locale) || tr(ui.catalog.subtitle, locale)}
        breadcrumb={[{ label: title }]}
        imageUrl={hero?.imageUrl || pageImage("catalog")}
        imageAlt={locale === "es" ? "Selección de regalos artesanales de Yahi@rte" : "Yahi@rte handmade gift selection"}
        visual={{ icons: ["gift", "flower"], tones: ["rose", "champagne"], badge: locale === "es" ? "Selección curada" : "Curated selection", stat: String(list.length), statLabel: tr(ui.catalog.results, locale) }}
      >
        <form action={`/${locale}/catalogo`} className="flex max-w-xl items-center gap-2 overflow-hidden rounded-pill border border-line bg-paper px-3 py-1.5 transition focus-within:border-primary dark:border-ivory/15 dark:bg-night-raised">
          <Search className="h-4 w-4 text-muted dark:text-ivory/50" aria-hidden />
          <input name="q" defaultValue={q} placeholder={tr(ui.common.searchPlaceholder, locale)} aria-label={tr(ui.catalog.searchLabel, locale)} className="w-full bg-transparent py-1.5 text-sm text-ink placeholder:text-muted focus:outline-none dark:text-ivory" />
          {categoria && <input type="hidden" name="categoria" value={categoria} />}
          {ocasion && <input type="hidden" name="ocasion" value={ocasion} />}
          {destinatario && <input type="hidden" name="destinatario" value={destinatario} />}
          {max ? <input type="hidden" name="max" value={max} /> : null}
          <button type="submit" className="min-h-10 rounded-pill bg-primary px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-primary-dark">{tr(ui.common.search, locale)}</button>
        </form>
      </PageIntro>}

      <Container className="py-8">
        <div data-reveal className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted dark:text-ivory/50"><strong className="text-ink dark:text-ivory">{list.length}</strong> {tr(ui.catalog.results, locale)}</p>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted dark:text-ivory/50">{tr(ui.common.sortBy, locale)}:</span>
            {[
              { key: "nuevo", label: tr(ui.catalog.sortNewest, locale) },
              { key: "popular", label: tr(ui.catalog.sortPopular, locale) },
              { key: "precio-asc", label: tr(ui.catalog.sortPriceAsc, locale) },
              { key: "precio-desc", label: tr(ui.catalog.sortPriceDesc, locale) }
            ].map((s) => (
              <LocalLink key={s.key} href={build({ sort: s.key === "nuevo" ? undefined : s.key })}
                className={cn("border-b pb-0.5 transition", sort === s.key ? "border-mauve-deep font-semibold text-mauve-deep dark:border-champagne dark:text-champagne" : "border-transparent text-muted hover:border-line hover:text-ink dark:text-ivory/55 dark:hover:text-ivory")}>
                {s.label}
              </LocalLink>
            ))}
          </div>
        </div>

        {hasFilters && (
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4 dark:border-ivory/10">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-mauve-deep dark:text-champagne"><SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.5} /> {tr(ui.common.filters, locale)}</span>
            {activeCategory && <FilterChip label={pick(activeCategory.name, locale)} href={build({ categoria: undefined })} />}
            {ocasion && <FilterChip label={pick(occasions.find((o) => o.slug === ocasion)?.name ?? { es: ocasion, en: ocasion }, locale)} href={build({ ocasion: undefined })} />}
            {destinatario && <FilterChip label={pick(recipients.find((r) => r.slug === destinatario)?.name ?? { es: destinatario, en: destinatario }, locale)} href={build({ destinatario: undefined })} />}
            {max > 0 && <FilterChip label={`${tr(ui.common.upTo, locale)} ${formatPrice(max)}`} href={build({ max: undefined })} />}
            <LocalLink href="/catalogo" className="text-[11px] font-semibold text-muted underline-offset-2 hover:text-mauve-deep hover:underline dark:text-ivory/50">{tr(ui.common.clearFilters, locale)}</LocalLink>
          </div>
        )}

        <div className="mt-6 grid gap-8 lg:grid-cols-[236px_1fr] lg:gap-10">

          <MobileFilterDrawer
            label={tr(ui.common.filters, locale)}
            clearLabel={tr(ui.common.clearFilters, locale)}
            clearHref="/catalogo"
            showClear={hasFilters}
          >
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
          </MobileFilterDrawer>

          <div>
            {list.length === 0 ? (
              <div className="relative overflow-hidden border border-line bg-paper px-6 py-16 text-center dark:border-ivory/10 dark:bg-night-raised">
                <Orchid className="mx-auto mb-6 h-16 w-auto text-mauve/25" strokeWidth={1} />
                <p className="font-serif text-2xl text-ink dark:text-ivory">{tr(ui.common.noResults, locale)}</p>
                <ButtonLink href="/catalogo" variant="outline" className="mt-4">{tr(ui.common.clearFilters, locale)}</ButtonLink>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {list.map((p, index) => (
                  <div key={p.id} data-reveal className="h-full" style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }}>
                    <ProductCard product={p} locale={locale} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Container>

      <Container className="pb-16">
        <PageCta
          locale={locale}
          eyebrow={locale === "es" ? "Asesoría gratuita" : "Free advice"}
          title={locale === "es" ? "¿No sabes qué regalar?" : "Not sure what to gift?"}
          text={locale === "es" ? "Responde cuatro preguntas y te proponemos el detalle perfecto según la persona, la ocasión y tu presupuesto." : "Answer four questions and we will suggest the perfect detail for the person, occasion and budget."}
          primary={{ href: "/regalo-ideal", label: tr(ui.nav.giftFinder, locale) }}
          secondary={{ href: "/contacto", label: tr(ui.nav.contact, locale) }}
        />
      </Container>
    </>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group border-b border-line pb-1 dark:border-ivory/10">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition hover:text-mauve-deep dark:text-ivory/80 dark:hover:text-champagne [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="h-3.5 w-3.5 shrink-0 transition group-open:rotate-180" strokeWidth={1.5} aria-hidden />
      </summary>
      <ul className="space-y-1 px-1 pb-1.5">{children}</ul>
    </details>
  );
}

function FilterChip({ label, href }: { label: string; href: string }) {
  return (
    <LocalLink href={href} className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-mauve/30 bg-mauve-soft/40 px-3 text-[11px] font-medium text-mauve-deep transition hover:border-mauve dark:border-champagne/25 dark:bg-champagne/10 dark:text-champagne">
      {label}<span aria-hidden>×</span>
    </LocalLink>
  );
}

function FilterItem({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <li>
      <LocalLink href={href} className={cn("block border-l-2 py-1.5 pl-3 text-sm transition", active ? "border-champagne font-medium text-forest dark:text-champagne" : "border-transparent text-muted hover:border-line hover:text-ink dark:text-ivory/55 dark:hover:text-ivory")}>
        {children}
      </LocalLink>
    </li>
  );
}
