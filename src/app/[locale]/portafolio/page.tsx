import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { PortfolioGrid } from "@/components/portfolio-grid";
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
    <>
      {hero?.visible && (
        <PageIntro
          locale={locale}
          eyebrow={pick(hero.eyebrow, locale)}
          title={pick(hero.title, locale)}
          text={pick(hero.text, locale)}
          breadcrumb={[{ label: tr(ui.nav.portfolio, locale) }]}
          actions={
            <>
              <ButtonLink href="/solicitar-evento">{tr(ui.nav.event, locale)}</ButtonLink>
              <ButtonLink href="/servicios" variant="outline">{tr(ui.nav.services, locale)}</ButtonLink>
            </>
          }
          visual={{ icons: ["frame", "gem"], tones: ["rose", "champagne"], badge: locale === "es" ? "Eventos reales" : "Real events", stat: String(items.length), statLabel: locale === "es" ? "proyectos" : "projects" }}
        />
      )}
      <Container className="py-10">
        <PortfolioGrid items={items} locale={locale} />
      </Container>
      <Container className="pb-16">
        <PageCta
          locale={locale}
          eyebrow={locale === "es" ? "Tu evento, tu historia" : "Your event, your story"}
          title={locale === "es" ? "¿Imaginas tu celebración con nuestro sello?" : "Can you picture your celebration with our signature?"}
          text={locale === "es" ? "Cuéntanos qué tienes en mente y diseñamos una propuesta a tu medida." : "Tell us what you have in mind and we will design a proposal made for you."}
          primary={{ href: "/solicitar-evento", label: tr(ui.nav.event, locale) }}
          secondary={{ href: "/servicios", label: tr(ui.nav.services, locale) }}
        />
      </Container>
    </>
  );
}
