import type { Metadata } from "next";
import { portfolio } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
import { PortfolioGrid } from "@/components/portfolio-grid";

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
  const items = portfolio.map((p) => ({ id: p.id, title: pick(p.title, locale), type: p.type, style: p.style, color: p.color, icon: p.icon, tone: p.tone }));
  return (
    <Container className="py-12">
      <SectionHeading eyebrow={tr(ui.nav.portfolio, locale)} title={tr(ui.portfolio.title, locale)} text={tr(ui.portfolio.subtitle, locale)} />
      <PortfolioGrid items={items} locale={locale} />
    </Container>
  );
}
