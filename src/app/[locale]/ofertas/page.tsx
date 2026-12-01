import type { Metadata } from "next";
import { products } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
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
  const offers = products.filter((p) => p.compareAt && p.compareAt > p.price);
  return (
    <Container className="py-12">
      <SectionHeading eyebrow={tr(ui.nav.offers, locale)} title={tr(ui.nav.offers, locale)} text={locale === "es" ? "Precios especiales por tiempo limitado." : "Special prices for a limited time."} />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {offers.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
      </div>
      {offers.length === 0 && <p className="text-center text-sm text-muted">{tr(ui.common.noResults, locale)}</p>}
    </Container>
  );
}
