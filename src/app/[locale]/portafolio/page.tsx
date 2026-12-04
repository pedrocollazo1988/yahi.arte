import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, pick, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
import { PortfolioGrid } from "@/components/portfolio-grid";
import { LogoWatermark } from "@/components/logo-watermark";
import { getSiteSections, getStorePortfolio, isPageEnabled } from "@/lib/content-store";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Portafolio de eventos" : "Event portfolio",
    description: loc === "es" ? "Bodas, quinceañeros, cumpleaños y eventos corporativos que llevan el sello de Yahi@rte." : "Weddings, quinceañeras, birthdays and corporate events with the Yahi@rte signature.",
    locale: loc,
    path: `/${loc}/portafolio`
  });
}

export default async function PortfolioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("portfolio"))) notFound();
  const [sections, portfolio] = await Promise.all([getSiteSections("portfolio"), getStorePortfolio()]);
  const hero = sections.find((section) => section.sectionKey === "hero");
  const items = portfolio.map((p) => ({
    id: p.id,
    title: pick(p.title, locale),
    type: p.type,
    style: p.style,
    color: p.color,
    icon: p.icon,
    tone: p.tone,
    imageUrl: p.imageUrl
  }));
  return (
    <Container className="relative py-12">
      <LogoWatermark className="left-0 top-0 h-40 sm:h-56 lg:h-72" />
      {hero?.visible && <SectionHeading eyebrow={pick(hero.eyebrow, locale)} title={pick(hero.title, locale)} text={pick(hero.text, locale)} />}
      <PortfolioGrid items={items} locale={locale} />
    </Container>
  );
}
