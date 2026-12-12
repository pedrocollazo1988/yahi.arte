import type { Metadata } from "next";
import { occasions, recipients } from "@/data";
import { getStoreProducts } from "@/lib/store";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { getSiteSection, isPageEnabled } from "@/lib/content-store";
import { PageIntro } from "@/components/page-intro";
import { GiftFinder } from "@/components/gift-finder";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Encuentra el regalo ideal" : "Find the ideal gift",
    description: loc === "es" ? "Responde 4 preguntas y te recomendamos el regalo perfecto según quién, ocasión, presupuesto y estilo." : "Answer 4 questions and we recommend the perfect gift by recipient, occasion, budget and style.",
    locale: loc,
    path: `/${loc}/regalo-ideal`
  });
}

export default async function GiftFinderPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("giftfinder"))) notFound();
  const hero = await getSiteSection("giftfinder", "hero");
  const items = (await getStoreProducts()).map((p) => ({ id: p.id, slug: p.slug, name: pick(p.name, locale), price: p.price, occasions: p.occasions, recipients: p.recipients, tags: p.tags, icon: p.icon, tone: p.tone, imageUrl: p.imageUrl }));
  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={hero?.eyebrow[locale] || tr(ui.nav.giftFinder, locale)}
        title={hero?.title[locale] || tr(ui.giftFinder.title, locale)}
        text={hero?.text[locale] || tr(ui.giftFinder.subtitle, locale)}
        breadcrumb={[{ label: tr(ui.nav.giftFinder, locale) }]}
        visual={{ icons: ["gift", "heart"], tones: ["rose", "champagne"], badge: String(hero?.settings.badgeEs ?? (locale === "es" ? "Cuatro preguntas" : "Four questions")), stat: "4", statLabel: locale === "es" ? "pasos" : "steps" }}
      />
      <Container className="py-10">
        <GiftFinder items={items} recipients={recipients.map((r) => ({ slug: r.slug, label: pick(r.name, locale) }))} occasions={occasions.map((o) => ({ slug: o.slug, label: pick(o.name, locale) }))} locale={locale} />
      </Container>
    </>
  );
}
