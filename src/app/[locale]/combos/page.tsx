import type { Metadata } from "next";
import { Check, Package } from "lucide-react";
import { combos } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb } from "@/lib/seo";
import { Artwork } from "@/components/artwork";
import { AddToCart } from "@/components/add-to-cart";
import { Container, OrchidDivider, SectionHeading } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";
import { formatPrice } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Combos para regalar" : "Gift sets",
    description: loc === "es" ? "Cajas y cestas prediseñadas con niveles Esencial, Especial y Premium para cada ocasión." : "Pre-designed boxes and baskets with Essential, Special and Premium tiers for every occasion.",
    locale: loc,
    path: `/${loc}/combos`
  });
}

export default async function CombosPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const tiers = [
    { key: "essential" as const, label: tr(ui.combos.essential, locale), text: tr(ui.combos.tierEssentialText, locale) },
    { key: "special" as const, label: tr(ui.combos.special, locale), text: tr(ui.combos.tierSpecialText, locale) },
    { key: "premium" as const, label: tr(ui.combos.premium, locale), text: tr(ui.combos.tierPremiumText, locale) }
  ];

  return (
    <>
      <JsonLd data={jsonLdBreadcrumb([{ name: tr(ui.nav.home, locale), path: `/${locale}` }, { name: tr(ui.combos.title, locale), path: `/${locale}/combos` }])} />
      <div className="border-b border-ink/8 bg-white py-12 dark:border-white/10 dark:bg-[#111111]">
        <Container>
          <SectionHeading eyebrow={tr(ui.nav.combos, locale)} title={tr(ui.combos.title, locale)} text={tr(ui.combos.subtitle, locale)} />
          <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
            {tiers.map((t) => (
              <div key={t.key} className="rounded-2xl border border-candy/25 bg-ivory p-5 text-center dark:bg-white/5">
                <p className="font-serif text-xl text-ink dark:text-white">{t.label}</p>
                <p className="mt-1 text-xs text-muted dark:text-white/55">{t.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </div>

      <Container className="py-12">
        <div className="space-y-8">
          {combos.map((combo) => (
            <article key={combo.id} id={combo.slug} className="grid gap-6 rounded-3xl border border-ink/8 bg-white p-4 sm:p-6 lg:grid-cols-[320px_1fr] dark:border-white/10 dark:bg-[#171717]">
              <Artwork icon={combo.icon} tone={combo.tone} label={pick(combo.name, locale)} className="aspect-[4/3] w-full rounded-2xl" />
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl text-ink dark:text-white">{pick(combo.name, locale)}</h2>
                    <p className="mt-1 text-sm text-muted dark:text-white/60">{pick(combo.description, locale)}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne/10 px-3 py-1 text-[11px] font-semibold text-candy"><Package className="h-3 w-3" /> {combo.items.length} {tr(ui.common.items, locale)}</span>
                </div>
                <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {combo.items.map((it) => <li key={pick(it, "es")} className="flex items-center gap-2 text-xs text-ink/70 dark:text-white/60"><Check className="h-3.5 w-3.5 text-candy" />{pick(it, locale)}</li>)}
                </ul>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {tiers.map((t) => (
                    <div key={t.key} className="rounded-2xl border border-ink/10 p-3 text-center dark:border-white/10">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-candy">{t.label}</p>
                      <p className="mt-1 font-serif text-xl text-ink dark:text-white">{formatPrice(combo.prices[t.key])}</p>
                      <AddToCart locale={locale} className="mt-2 w-full px-3 py-2 text-xs" label={tr(ui.common.addToCart, locale)}
                        item={{ key: `combo-${combo.id}-${t.key}`, id: combo.id, kind: "combo", slug: combo.slug, name: `${pick(combo.name, locale)} · ${t.label}`, price: combo.prices[t.key], tier: t.label }} />
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[11px] text-muted dark:text-white/40">{tr(ui.combos.stockNote, locale)} · {combo.stock} {tr(ui.common.units, locale)}</p>
              </div>
            </article>
          ))}
        </div>
        <OrchidDivider className="my-12" />
        <div className="rounded-3xl bg-gradient-to-r from-candy via-grape to-sky p-8 text-center text-white">
          <h2 className="font-serif text-2xl">{tr(ui.combos.buildTitle, locale)}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/70">{tr(ui.combos.buildText, locale)}</p>
          <LocalLink href="/arma-tu-regalo" className="mt-5 inline-flex rounded-full bg-champagne px-6 py-3 text-sm font-semibold text-ink">{tr(ui.combos.buildTitle, locale)}</LocalLink>
        </div>
      </Container>
    </>
  );
}
