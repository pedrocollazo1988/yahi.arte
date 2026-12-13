import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Clock, MapPin, Sparkles } from "lucide-react";
import { daysLabel, isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb, jsonLdFaq, jsonLdProduct } from "@/lib/seo";
import { ProductBuyBox } from "@/components/product-buy-box";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { ProductViewTracker } from "@/components/product-view-tracker";
import { Container, OrchidDivider, Stars } from "@/components/ui";
import { Orchid } from "@/components/artwork";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";
import { formatPrice } from "@/lib/utils";
import { getStoreProduct, getStoreProducts } from "@/lib/store";
import { adaptText, getPersonalizationOptions, getStoreOptions } from "@/lib/store-options";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const product = await getStoreProduct(slug);
  if (!product) notFound();
  return buildMetadata({
    title: pick(product.name, loc),
    description: pick(product.short, loc),
    locale: loc,
    path: `/${loc}/producto/${slug}`
  });
}

export default async function ProductPage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const product = await getStoreProduct(slug);
  if (!product) notFound();

  const name = pick(product.name, locale);
  const allProducts = await getStoreProducts();
  const related = allProducts.filter((p) => p.id !== product.id && (p.category === product.category || p.occasions.some((o) => product.occasions.includes(o)))).slice(0, 4);
  const [storeOptions, personalization] = await Promise.all([getStoreOptions(), getPersonalizationOptions()]);
  const { pickup } = storeOptions;
  const faqs = [
    {
      q: locale === "es" ? "¿Cuánto tarda la preparación?" : "How long does preparation take?",
      a: locale === "es" ? `Este producto se prepara en ${product.prepDays} días laborables antes de la entrega.` : `This product is prepared in ${product.prepDays} business days before delivery.`
    },
    {
      q: locale === "es" ? "¿Puedo personalizarlo?" : "Can I personalise it?",
      a: product.personalization?.length
        ? (locale === "es" ? "Sí: puedes añadir color, nombre y dedicatoria al añadirlo al carrito." : "Yes: you can add a colour, name and message when adding it to the cart.")
        : (locale === "es" ? "Este producto se entrega tal como se muestra." : "This product is delivered as shown.")
    },
    {
      q: locale === "es" ? "¿Dónde lo entregan?" : "Where do you deliver?",
      a: locale === "es" ? `Por ahora entregamos a domicilio en toda la provincia de Artemisa${pickup ? " y puedes recoger gratis en nuestro local de Artemisa" : ""}. La tarifa y la fecha se muestran en el carrito y al pagar.` : `For now we deliver to homes across Artemisa province${pickup ? ", and you can pick up for free at our store in Artemisa" : ""}. The fee and date are shown in the cart and at checkout.`
    }
  ];

  return (
    <>
      <JsonLd data={[jsonLdProduct({ name, description: pick(product.description, locale), slug, price: product.price, stock: product.stock, rating: product.rating, reviews: product.reviews, code: product.code, locale }), jsonLdBreadcrumb([{ name: tr(ui.nav.home, locale), path: `/${locale}` }, { name: tr(ui.catalog.title, locale), path: `/${locale}/catalogo` }, { name, path: `/${locale}/producto/${slug}` }]), jsonLdFaq(faqs)]} />

      <ProductViewTracker id={product.id} name={name} price={product.price} />
      <div className="relative overflow-hidden">
        <Orchid className="pointer-events-none absolute -right-20 top-10 h-80 w-auto text-forest/[0.05] dark:text-ivory/[0.05]" strokeWidth={0.9} />
      <Container className="relative py-8">
        <nav aria-label="Breadcrumb" className="text-xs text-muted dark:text-ivory/50">
          <LocalLink href="/" className="transition hover:text-mauve-deep dark:hover:text-champagne">{tr(ui.nav.home, locale)}</LocalLink> <span aria-hidden>/</span>
          <LocalLink href="/catalogo" className="transition hover:text-mauve-deep dark:hover:text-champagne"> {tr(ui.product.breadcrumb, locale)}</LocalLink> <span aria-hidden>/</span>
          <span className="text-ink dark:text-ivory"> {name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div data-reveal>
            <ProductGallery
              name={name}
              slug={product.slug}
              locale={locale}
              imageUrl={product.imageUrl}
              images={product.images ?? []}
              icon={product.icon}
              tone={product.tone}
              off={product.compareAt ? Math.round((1 - product.price / product.compareAt) * 100) : 0}
            />
          </div>

          <div data-reveal style={{ animationDelay: "100ms" }} className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex items-center gap-2 text-xs text-muted dark:text-ivory/50">
              <span className="uppercase tracking-[0.18em]">{product.code}</span>
              <span aria-hidden>·</span>
              {product.reviews > 0 ? (
                <><Stars rating={product.rating} /><span>{product.rating} ({product.reviews} {tr(ui.common.reviews, locale)})</span></>
              ) : (
                <span>{tr(ui.common.new, locale)}</span>
              )}
            </div>
            <h1 className="mt-2 font-serif text-3xl leading-tight text-ink sm:text-4xl dark:text-ivory">{name}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-ivory/60">{pick(product.short, locale)}</p>

            <div className="mt-6">
              <ProductBuyBox locale={locale} personalization={personalization} zonesText={adaptText(tr(ui.product.zones, locale), storeOptions, locale).replace(/\s*\n\s*/g, " ")} product={{ id: product.id, slug: product.slug, name, price: product.price, stock: product.stock, colors: Boolean(product.personalization?.includes("color")), message: Boolean(product.personalization?.includes("message") || product.personalization?.includes("photo") || product.personalization?.includes("logo")), prepDays: product.prepDays, imageUrl: product.imageUrl ?? product.images?.[0]?.url }} />
            </div>

            <div className="mt-6 grid gap-3 border-y border-line py-4 text-xs sm:grid-cols-2 dark:border-ivory/10">
              <p className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-champagne-deep dark:text-champagne" /><span>{tr(ui.common.prepTime, locale)}: <strong>{daysLabel(product.prepDays, locale)}</strong></span></p>
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne-deep dark:text-champagne" /><span>{adaptText(tr(ui.product.zones, locale), storeOptions, locale)}</span></p>
              <p className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-champagne-deep dark:text-champagne" /><span>{pick(product.measures, locale)}</span></p>
              <p className="flex items-start gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-champagne-deep dark:text-champagne" /><span>{pick(product.contents, locale)}</span></p>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-10 border-t border-line pt-10 lg:grid-cols-[1.4fr_1fr] dark:border-ivory/10">
          <div data-reveal>
            <h2 className="font-serif text-2xl text-ink dark:text-ivory">{tr(ui.product.description, locale)}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-ivory/60">{pick(product.description, locale)}</p>
            <h2 className="mt-8 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.product.faqTitle, locale)}</h2>
            <div className="mt-3 divide-y divide-ink/8 dark:divide-ivory/10">
              {faqs.map((f) => (
                <details key={f.q} className="group py-3">
                  <summary className="flex items-center justify-between gap-4 text-sm font-medium text-ink dark:text-ivory">
                    {f.q}<span className="faq-plus text-champagne-deep transition dark:text-champagne">+</span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <aside data-reveal style={{ animationDelay: "120ms" }} className="border border-line bg-sage-soft/60 p-6 dark:border-ivory/10 dark:bg-night-raised">
            <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.product.processTitle, locale)}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{adaptText(tr(ui.product.processText, locale), storeOptions, locale)}</p>
            <OrchidDivider className="my-5" />
            <p className="text-xs text-muted dark:text-ivory/50">{locale === "es" ? "Precio de referencia en USD. El equivalente en CUP se calcula con la tasa del día." : "Reference price in USD. The CUP equivalent is calculated at the daily rate."}</p>
            <p className="mt-2 font-serif text-2xl text-ink dark:text-ivory">{formatPrice(product.price)} <span className="text-xs font-sans text-muted">USD</span></p>
          </aside>
        </div>
      </Container>
      </div>

      {related.length > 0 && (
        <Container className="pb-16">
          <h2 className="mb-6 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.product.related, locale)}</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {related.map((p, index) => (
              <div key={p.id} data-reveal style={{ animationDelay: `${index * 55}ms` }} className="h-full">
                <ProductCard product={p} locale={locale} />
              </div>
            ))}
          </div>
        </Container>
      )}
    </>
  );
}
