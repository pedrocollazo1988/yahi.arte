import type { Metadata } from "next";
import { isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { getBuilderOptions } from "@/lib/builder-options";
import { buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { getSiteSection, isPageEnabled } from "@/lib/content-store";
import { PageIntro } from "@/components/page-intro";
import { getPersonalizationOptions } from "@/lib/store-options";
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
  const { bases: baseOptions, extras: extraOptions } = await getBuilderOptions(locale);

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
        <ComboBuilder bases={baseOptions} extras={extraOptions} locale={locale} options={await getPersonalizationOptions()} />
      </Container>
    </>
  );
}
