import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { occasions } from "@/data";
import { occasionPages } from "@/data/ocasiones";
import { isLocale, pick, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb, jsonLdFaq } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { adaptText, getStoreOptions } from "@/lib/store-options";
import { ProductCard } from "@/components/product-card";
import { ComboCard } from "@/components/combo-card";
import { JsonLd } from "@/components/json-ld";
import { getStoreProducts } from "@/lib/store";
import { getStoreCombos } from "@/lib/content-store";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; ocasion: string }>;

const trim = (text: string, max: number) => (text.length <= max ? text : `${text.slice(0, text.lastIndexOf(" ", max - 1))}…`);

const find = (slug: string) => {
  const occasion = occasions.find((o) => o.slug === slug);
  const page = occasionPages[slug];
  return occasion && page ? { occasion, page } : null;
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, ocasion } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const found = find(ocasion);
  if (!found) return {};
  const name = pick(found.occasion.name, loc);
  return buildMetadata({
    title: loc === "es" ? `${name}: regalos en Artemisa` : `${name} gifts in Artemisa`,
    description: trim(adaptText(pick(found.page.intro, loc), await getStoreOptions(), loc).replace(/\s*\n\s*/g, " "), 158),
    locale: loc,
    path: `/${loc}/regalos/${ocasion}`
  });
}

export default async function OccasionPage({ params }: { params: Params }) {
  const { locale: raw, ocasion } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const found = find(ocasion);
  if (!found) notFound();
  const { occasion, page } = found;
  const name = pick(occasion.name, locale);
  const es = locale === "es";
  const [products, combos] = await Promise.all([getStoreProducts(), getStoreCombos()]);
  const list = products.filter((p) => p.occasions.includes(ocasion));
  const comboList = combos.filter((c) => c.occasions.includes(ocasion)).slice(0, 3);
  const from = list.length ? Math.min(...list.map((p) => p.price)) : null;
  const options = await getStoreOptions();
  const faqs = page.faqs.map((f) => ({ q: pick(f.q, locale), a: adaptText(pick(f.a, locale), options, locale) }));

  return (
    <>
      <JsonLd data={jsonLdBreadcrumb([{ name: es ? "Inicio" : "Home", path: `/${locale}` }, { name: es ? "Regalos" : "Gifts", path: `/${locale}/catalogo` }, { name, path: `/${locale}/regalos/${ocasion}` }])} />
      <JsonLd data={jsonLdFaq(faqs)} />
      <PageIntro
        locale={locale}
        eyebrow={es ? "Regalos por ocasión" : "Gifts by occasion"}
        title={es ? `${name}: regalos` : `${name} gifts`}
        text={adaptText(pick(page.intro, locale), options, locale)}
        breadcrumb={[{ label: es ? "Catálogo" : "Catalogue", href: "/catalogo" }, { label: name }]}
        compact
      />
      <Container className="pb-16 pt-8">
        <div className="mb-8 flex flex-wrap items-center gap-3 text-sm text-muted">
          <span>{list.length} {es ? "productos" : "products"}{from !== null ? ` · ${es ? "desde" : "from"} ${formatPrice(from)}` : ""}</span>
          <ButtonLink href={`/${locale}/catalogo?ocasion=${ocasion}`} variant="outline" className="min-h-11 px-4 py-2 text-sm">{es ? "Filtrar en el catálogo" : "Filter in the catalogue"}</ButtonLink>
          <ButtonLink href={`/${locale}/regalo-ideal`} variant="ghost" className="text-sm">{es ? "Ayúdame a elegir" : "Help me choose"}</ButtonLink>
        </div>
        {list.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {list.map((product) => <ProductCard key={product.slug} product={product} locale={locale} />)}
          </div>
        ) : (
          <p className="rounded-card border border-line p-8 text-center text-sm text-muted dark:border-ivory/10">{es ? "Pronto añadiremos regalos para esta ocasión. Mientras, mira el catálogo completo." : "Gifts for this occasion are coming soon. Meanwhile, browse the full catalogue."}</p>
        )}
        {comboList.length > 0 && (
          <section className="mt-14">
            <h2 className="font-serif text-2xl text-ink dark:text-ivory">{es ? "Combos para esta ocasión" : "Combos for this occasion"}</h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {comboList.map((combo) => <ComboCard key={combo.slug} combo={combo} locale={locale} />)}
            </div>
          </section>
        )}
        <section className="mt-14 grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-2xl text-ink dark:text-ivory">{es ? "Consejos" : "Tips"}</h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink/80 dark:text-ivory/80">
              {page.tips.map((tip, i) => <li key={i} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary dark:bg-champagne" aria-hidden />{pick(tip, locale)}</li>)}
            </ul>
          </div>
          <div>
            <h2 className="font-serif text-2xl text-ink dark:text-ivory">{es ? "Preguntas frecuentes" : "FAQ"}</h2>
            <div className="mt-4 divide-y divide-line rounded-card border border-line bg-paper dark:divide-ivory/10 dark:border-ivory/10 dark:bg-night-raised">
              {faqs.map((f) => (
                <details key={f.q} className="group p-4">
                  <summary className="cursor-pointer list-none font-medium text-ink dark:text-ivory">{f.q}</summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <nav aria-label={es ? "Otras ocasiones" : "Other occasions"} className="mt-14 flex flex-wrap gap-2">
          {occasions.filter((o) => o.slug !== ocasion && occasionPages[o.slug]).map((o) => (
            <a key={o.slug} href={`/${locale}/regalos/${o.slug}`} className="nav-pill inline-flex min-h-11 items-center rounded-full border border-line px-4 text-sm dark:border-ivory/15">{pick(o.name, locale)}</a>
          ))}
        </nav>
      </Container>
    </>
  );
}
