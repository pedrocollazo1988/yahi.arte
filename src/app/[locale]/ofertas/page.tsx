import type { Metadata } from "next";
import { getStoreProducts } from "@/lib/store";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { getSiteSection, isPageEnabled } from "@/lib/content-store";
import { PageCta, PageIntro } from "@/components/page-intro";
import { ProductCard } from "@/components/product-card";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Ofertas y regalos con descuento" : "Offers and discounted gifts",
    description: loc === "es" ? "Regalos y combos con descuento por temporada. Aprovecha antes de que se agoten." : "Seasonal discounted gifts and gift sets. Grab them before they sell out.",
    locale: loc,
    path: `/${loc}/ofertas`
  });
}

export default async function OffersPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("offers"))) notFound();
  const [hero, cta] = await Promise.all([getSiteSection("offers", "hero"), getSiteSection("offers", "cta")]);
  // Catálogo real de la base (antes usaba los productos de muestra, con valoraciones inventadas).
  const offers = (await getStoreProducts()).filter((p) => p.compareAt && p.compareAt > p.price);
  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={hero?.eyebrow[locale] || tr(ui.nav.offers, locale)}
        title={hero?.title[locale] || tr(ui.nav.offers, locale)}
        text={hero?.text[locale] || (locale === "es" ? "Precios especiales por tiempo limitado." : "Special prices for a limited time.")}
        breadcrumb={[{ label: tr(ui.nav.offers, locale) }]}
        visual={{ icons: ["gift", "sparkles"], tones: ["rose", "champagne"], badge: String(hero?.settings.badgeEs ?? (locale === "es" ? "Ofertas activas" : "Active offers")), stat: String(offers.length), statLabel: locale === "es" ? "productos" : "products" }}
      />
      <Container className="py-10">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {offers.map((p, index) => (
            <div key={p.id} data-reveal style={{ animationDelay: `${Math.min(index, 12) * 45}ms` }} className="h-full">
              <ProductCard product={p} locale={locale} />
            </div>
          ))}
        </div>
        {offers.length === 0 && <p className="text-center text-sm text-muted dark:text-ivory/60">{tr(ui.common.noResults, locale)}</p>}
      </Container>
      <Container className="pb-16">
        {cta?.visible !== false && (
          <PageCta
            locale={locale}
            title={cta?.title[locale] || (locale === "es" ? "Encuentra el regalo ideal sin complicarte" : "Find the ideal gift without the fuss")}
            text={cta?.text[locale] || (locale === "es" ? "Responde cuatro preguntas y te mostramos opciones dentro de tu presupuesto." : "Answer four questions and we will show options within your budget.")}
            primary={{ href: cta?.ctaHref || "/regalo-ideal", label: cta?.ctaLabel[locale] || tr(ui.nav.giftFinder, locale) }}
            secondary={{ href: "/catalogo", label: tr(ui.nav.catalog, locale) }}
          />
        )}
      </Container>
    </>
  );
}
