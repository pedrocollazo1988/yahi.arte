import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check, Package } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb } from "@/lib/seo";
import { Artwork } from "@/components/artwork";
import { AddToCart } from "@/components/add-to-cart";
import { Container, SectionHeading } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { JsonLd } from "@/components/json-ld";
import { formatPrice } from "@/lib/utils";
import { getSiteSections, getStoreCombos, isPageEnabled } from "@/lib/content-store";
import { pageImage } from "@/lib/page-images";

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
  if (!(await isPageEnabled("combos"))) notFound();
  const sections = await getSiteSections("combos");
  const byKey = new Map(sections.map((section) => [section.sectionKey, section]));
  const hero = byKey.get("hero");
  const list = byKey.get("list");
  const cta = byKey.get("cta");
  const combos = await getStoreCombos();
  const customTiers = Array.isArray(hero?.settings.tiers) ? (hero.settings.tiers as { labelEs?: string; labelEn?: string; textEs?: string; textEn?: string }[]) : [];
  const tiers = [
    { key: "essential" as const, label: tr(ui.combos.essential, locale), text: tr(ui.combos.tierEssentialText, locale) },
    { key: "special" as const, label: tr(ui.combos.special, locale), text: tr(ui.combos.tierSpecialText, locale) },
    { key: "premium" as const, label: tr(ui.combos.premium, locale), text: tr(ui.combos.tierPremiumText, locale) }
  ].map((tier, index) => ({
    ...tier,
    label: (locale === "es" ? customTiers[index]?.labelEs : customTiers[index]?.labelEn) || tier.label,
    text: (locale === "es" ? customTiers[index]?.textEs : customTiers[index]?.textEn) || tier.text
  }));

  return (
    <>
      <JsonLd data={jsonLdBreadcrumb([{ name: tr(ui.nav.home, locale), path: `/${locale}` }, { name: tr(ui.combos.title, locale), path: `/${locale}/combos` }])} />
      {hero?.visible && (
        <PageIntro
        showLogo
          locale={locale}
          eyebrow={pick(hero.eyebrow, locale)}
          title={pick(hero.title, locale)}
          text={pick(hero.text, locale)}
          breadcrumb={[{ label: tr(ui.combos.title, locale) }]}
          imageUrl={hero.imageUrl || pageImage("combos")}
          imageAlt={pick(hero.title, locale)}
          visual={{ icons: ["gift", "cake"], tones: ["rose", "champagne"], badge: locale === "es" ? "Cajas y cestas" : "Boxes and baskets", stat: String(combos.length), statLabel: locale === "es" ? "combos" : "gift sets" }}
        >
          <div className="grid max-w-3xl gap-3 sm:grid-cols-3">
            {tiers.map((t, index) => (
              <div key={t.key} data-reveal style={{ animationDelay: `${index * 80}ms` }} className="border border-line bg-paper p-4 text-center dark:border-ivory/10 dark:bg-night-raised">
                <p className="font-serif text-lg text-ink dark:text-ivory">{t.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted dark:text-ivory/55">{t.text}</p>
              </div>
            ))}
          </div>
        </PageIntro>
      )}

      <Container className="py-12">
        {list?.visible && pick(list.title, locale) && (
          <div className="mb-8">
            <SectionHeading eyebrow={pick(list.eyebrow, locale)} title={pick(list.title, locale)} text={pick(list.text, locale)} />
          </div>
        )}
        {(!list || list.visible) && (combos.length === 0 ? (
          <p className="border border-line bg-paper p-10 text-center text-sm text-muted dark:border-ivory/10 dark:bg-night-raised dark:text-ivory/55">
            {locale === "es" ? "No hay combos disponibles en este momento." : "There are no gift sets available right now."}
          </p>
        ) : (
        <div className="space-y-8">
          {combos.map((combo, index) => (
            <article key={combo.id} id={combo.slug} data-reveal style={{ animationDelay: `${Math.min(index, 6) * 60}ms` }} className="group grid gap-6 border border-line bg-paper p-4 transition hover:border-forest/35 sm:p-6 lg:grid-cols-[320px_1fr] dark:border-ivory/10 dark:bg-night-raised">
              <div className="overflow-hidden">
                {combo.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={combo.imageUrl} alt={pick(combo.name, locale)} className="aspect-[4/3] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <Artwork icon={combo.icon} tone={combo.tone} label={pick(combo.name, locale)} className="aspect-[4/3] w-full transition duration-500 group-hover:scale-[1.03]" />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-2xl text-ink dark:text-ivory">{pick(combo.name, locale)}</h2>
                    <p className="mt-1 text-sm text-muted dark:text-ivory/60">{pick(combo.description, locale)}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-mauve-soft/50 px-3 py-1 text-xs font-semibold text-mauve-deep dark:bg-mauve/15 dark:text-champagne"><Package className="h-3 w-3" /> {combo.items.length} {tr(ui.common.items, locale)}</span>
                </div>
                <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                  {combo.items.map((it) => <li key={pick(it, "es")} className="flex items-center gap-2 text-xs text-ink/70 dark:text-ivory/60"><Check className="h-3.5 w-3.5 text-champagne-deep dark:text-champagne" />{pick(it, locale)}</li>)}
                </ul>
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {tiers.map((t) => (
                    <div key={t.key} className="border border-line p-3 text-center dark:border-ivory/10">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mauve-deep dark:text-champagne">{t.label}</p>
                      <p className="mt-1 font-serif text-xl text-ink dark:text-ivory">{formatPrice(combo.prices[t.key])}</p>
                      <AddToCart locale={locale} className="mt-2 w-full px-3 py-2 text-xs" label={tr(ui.common.addToCart, locale)}
                        item={{ key: `combo-${combo.id}-${t.key}`, id: combo.id, kind: "combo", slug: combo.slug, name: `${pick(combo.name, locale)} · ${t.label}`, price: combo.prices[t.key], tier: t.label, tierKey: t.key, image: combo.imageUrl || undefined }} />
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs text-muted dark:text-ivory/55">{tr(ui.combos.stockNote, locale)} · {combo.stock} {tr(ui.common.units, locale)}</p>
              </div>
            </article>
          ))}
        </div>
        ))}
        {cta?.visible && (
          <div className="mt-12">
            <PageCta
              locale={locale}
              eyebrow={pick(cta.eyebrow, locale) || tr(ui.combos.buildTitle, locale)}
              title={pick(cta.title, locale)}
              text={pick(cta.text, locale)}
              primary={{ href: cta.ctaHref || "/arma-tu-regalo", label: pick(cta.ctaLabel, locale) || tr(ui.combos.buildTitle, locale) }}
              secondary={{ href: "/contacto", label: tr(ui.nav.contact, locale) }}
            />
          </div>
        )}
      </Container>
    </>
  );
}
