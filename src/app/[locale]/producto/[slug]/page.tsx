import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Clock, MapPin, Sparkles } from "lucide-react";
import { daysLabel, isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb, jsonLdFaq, jsonLdProduct } from "@/lib/seo";
import { Artwork } from "@/components/artwork";
import { ProductBuyBox } from "@/components/product-buy-box";
import { ProductCard } from "@/components/product-card";
import { WishButton } from "@/components/wish-button";
import { Container, OrchidDivider, Stars } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";
import { formatPrice } from "@/lib/utils";
import { getStoreProduct, getStoreProducts } from "@/lib/store";

export const dynamic = "force-dynamic";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const product = await getStoreProduct(slug);
  if (!product) return {};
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
      a: locale === "es" ? "Entregamos en las 15 provincias de Cuba y en la Isla de la Juventud. La tarifa y el plazo se muestran al elegir tu provincia y municipio en el checkout." : "We deliver to all 15 Cuban provinces and to Isla de la Juventud. The fee and lead time are shown when you choose your province and municipality at checkout."
    }
  ];

  return (
    <>
      <JsonLd data={[jsonLdProduct({ name, description: pick(product.description, locale), slug, price: product.price, stock: product.stock, rating: product.rating, reviews: product.reviews, code: product.code }), jsonLdBreadcrumb([{ name: tr(ui.nav.home, locale), path: `/${locale}` }, { name: tr(ui.catalog.title, locale), path: `/${locale}/catalogo` }, { name, path: `/${locale}/producto/${slug}` }]), jsonLdFaq(faqs)]} />

      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-copper/10 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-copper-deep/10 blur-3xl" aria-hidden />
      <Container className="relative py-8">
        <nav aria-label="Breadcrumb" className="text-xs text-muted dark:text-ivory/50">
          <LocalLink href="/" className="hover:text-copper">{tr(ui.nav.home, locale)}</LocalLink> <span aria-hidden>/</span>
          <LocalLink href="/catalogo" className="hover:text-copper"> {tr(ui.product.breadcrumb, locale)}</LocalLink> <span aria-hidden>/</span>
          <span className="text-ink dark:text-ivory"> {name}</span>
        </nav>

        <div className="mt-6 grid gap-10 lg:grid-cols-2">
          <div data-reveal>
            <div className="group relative overflow-hidden rounded-3xl bg-ivory shadow-soft dark:bg-paper/5">
              {product.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={product.imageUrl} alt={name} className="aspect-square w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
              ) : (
                <Artwork icon={product.icon} tone={product.tone} label={name} className="aspect-square w-full transition duration-700 group-hover:scale-[1.03]" />
              )}
              {product.compareAt && <span className="absolute left-4 top-4 rounded-full bg-copper-solid px-3 py-1 text-xs font-bold text-ivory">-{Math.round((1 - product.price / product.compareAt) * 100)}%</span>}
              <WishButton slug={product.slug} locale={locale} className="absolute right-4 top-4 h-11 w-11" />
            </div>
            {(product.images?.length ?? 0) > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {product.images!.slice(1, 5).map((image) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={image.url} src={image.url} alt={image.alt || name} loading="lazy" className="aspect-square rounded-xl object-cover ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:shadow-card dark:ring-white/10" />
                ))}
              </div>
            )}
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
              <ProductBuyBox locale={locale} product={{ id: product.id, slug: product.slug, name, price: product.price, stock: product.stock, colors: Boolean(product.personalization?.includes("color")), message: Boolean(product.personalization?.includes("message") || product.personalization?.includes("photo") || product.personalization?.includes("logo")), prepDays: product.prepDays }} />
            </div>

            <div className="mt-6 grid gap-3 rounded-2xl border border-ink/10 p-4 text-xs sm:grid-cols-2 dark:border-ivory/10">
              <p className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-copper" /><span>{tr(ui.common.prepTime, locale)}: <strong>{daysLabel(product.prepDays, locale)}</strong></span></p>
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-copper" /><span>{tr(ui.product.zones, locale)}</span></p>
              <p className="flex items-start gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-copper" /><span>{pick(product.measures, locale)}</span></p>
              <p className="flex items-start gap-2"><Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-copper" /><span>{pick(product.contents, locale)}</span></p>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div data-reveal>
            <h2 className="font-serif text-2xl text-ink dark:text-ivory">{tr(ui.product.description, locale)}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-ivory/60">{pick(product.description, locale)}</p>
            <h2 className="mt-8 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.product.faqTitle, locale)}</h2>
            <div className="mt-3 divide-y divide-ink/8 dark:divide-ivory/10">
              {faqs.map((f) => (
                <details key={f.q} className="group py-3">
                  <summary className="flex items-center justify-between gap-4 text-sm font-medium text-ink dark:text-ivory">
                    {f.q}<span className="faq-plus text-copper transition">+</span>
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
          <aside data-reveal style={{ animationDelay: "120ms" }} className="rounded-3xl border border-copper/25 bg-paper/60 p-6 shadow-card dark:bg-paper/5">
            <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.product.processTitle, locale)}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{tr(ui.product.processText, locale)}</p>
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
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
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
