import type { Metadata } from "next";
import { products } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { getSiteSection, isPageEnabled } from "@/lib/content-store";
import { PageIntro } from "@/components/page-intro";
import { ComboBuilder } from "@/components/combo-builder";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Arma tu regalo o combo" : "Build your gift set",
    description: loc === "es" ? "Elige una caja o cesta base, añade detalles y mira el precio actualizarse en vivo." : "Choose a box or basket, add details and watch the price update live.",
    locale: loc,
    path: `/${loc}/arma-tu-regalo`
  });
}

export default async function BuildPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("build-gift"))) notFound();
  const hero = await getSiteSection("build-gift", "hero");
  const bases = [
    { id: "box", name: locale === "es" ? "Caja clásica" : "Classic box", price: 12 },
    { id: "basket", name: locale === "es" ? "Cesta de mimbre" : "Wicker basket", price: 18 },
    { id: "premium", name: locale === "es" ? "Box premium" : "Premium box", price: 25 }
  ];
  const extras = products.map((p) => ({ id: p.id, name: pick(p.name, locale), price: p.price }));

  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={hero?.eyebrow[locale] || tr(ui.nav.buildCombo, locale)}
        title={hero?.title[locale] || tr(ui.combos.buildTitle, locale)}
        text={hero?.text[locale] || tr(ui.combos.buildText, locale)}
        breadcrumb={[{ label: tr(ui.nav.buildCombo, locale) }]}
        visual={{ icons: ["gift", "sparkles"], tones: ["rose", "champagne"], badge: String(hero?.settings.badgeEs ?? (locale === "es" ? "A tu medida" : "Made for you")), stat: "3", statLabel: locale === "es" ? "bases para elegir" : "bases to choose" }}
      />
      <Container className="py-10">
        <ComboBuilder bases={bases} extras={extras} locale={locale} />
      </Container>
    </>
  );
}
