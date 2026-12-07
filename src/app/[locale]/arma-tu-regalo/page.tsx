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
  const [hero, builder] = await Promise.all([
    getSiteSection("build-gift", "hero"),
    getSiteSection("build-gift", "builder")
  ]);
  const configuredBases = Array.isArray(builder?.settings.bases) ? (builder.settings.bases as Array<{ id?: string; nameEs?: string; nameEn?: string; labelEs?: string; labelEn?: string; price?: number; visible?: boolean }>) : [];
  const configuredExtras = Array.isArray(builder?.settings.extras) ? (builder.settings.extras as Array<{ id?: string; nameEs?: string; nameEn?: string; labelEs?: string; labelEn?: string; price?: number; visible?: boolean }>) : [];
  const bases = configuredBases
    .filter((item) => item.visible !== false && item.id && (item.nameEs || item.nameEn || item.labelEs || item.labelEn))
    .map((item) => ({
      id: String(item.id),
      name: locale === "es" ? item.nameEs || item.labelEs || item.nameEn || item.labelEn || "" : item.nameEn || item.labelEn || item.nameEs || item.labelEs || "",
      price: Number(item.price) || 0
    }));
  const extras = configuredExtras
    .filter((item) => item.visible !== false && item.id && (item.nameEs || item.nameEn || item.labelEs || item.labelEn))
    .map((item) => ({
      id: String(item.id),
      name: locale === "es" ? item.nameEs || item.labelEs || item.nameEn || item.labelEn || "" : item.nameEn || item.labelEn || item.nameEs || item.labelEs || "",
      price: Number(item.price) || 0
    }));
  const baseOptions = bases.length ? bases : [
    { id: "box", name: locale === "es" ? "Caja clásica" : "Classic box", price: 12 },
    { id: "basket", name: locale === "es" ? "Cesta de mimbre" : "Wicker basket", price: 18 },
    { id: "premium", name: locale === "es" ? "Box premium" : "Premium box", price: 25 }
  ];
  const extraOptions = extras.length ? extras : products.map((p) => ({ id: p.id, name: pick(p.name, locale), price: p.price }));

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
        {builder?.visible !== false && (builder?.title[locale] || builder?.text[locale]) && (
          <div className="mb-6 max-w-2xl">
            {builder?.title[locale] && <h2 className="font-serif text-2xl text-ink dark:text-ivory">{builder.title[locale]}</h2>}
            {builder?.text[locale] && <p className="mt-1 text-sm leading-relaxed text-muted dark:text-ivory/60">{builder.text[locale]}</p>}
          </div>
        )}
        <ComboBuilder bases={baseOptions} extras={extraOptions} locale={locale} />
      </Container>
    </>
  );
}
