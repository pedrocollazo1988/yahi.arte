import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdService } from "@/lib/seo";
import { Artwork } from "@/components/artwork";
import { LogoWatermark } from "@/components/logo-watermark";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";
import { getSiteSections, getStoreServices, isPageEnabled } from "@/lib/content-store";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Servicios de decoración de eventos" : "Event decor services",
    description: loc === "es" ? "Bodas, quinceañeros, cumpleaños, bautizos, graduaciones y eventos corporativos en Cuba." : "Weddings, quinceañeras, birthdays, christenings, graduations and corporate events in Cuba.",
    locale: loc,
    path: `/${loc}/servicios`
  });
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("services"))) notFound();
  const [sections, services] = await Promise.all([getSiteSections("services"), getStoreServices()]);
  const byKey = new Map(sections.map((section) => [section.sectionKey, section]));
  const hero = byKey.get("hero");
  const cta = byKey.get("cta");

  return (
    <>
      <JsonLd data={services.map((s) => jsonLdService({ name: pick(s.name, locale), description: pick(s.description, locale), slug: s.slug, priceFrom: s.priceFrom }))} />
      <Container className="relative py-12">
        <LogoWatermark className="right-0 top-0 h-40 sm:h-56 lg:h-72" />
        {hero?.visible && <SectionHeading eyebrow={pick(hero.eyebrow, locale)} title={pick(hero.title, locale)} text={pick(hero.text, locale)} />}
        {services.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink/15 p-10 text-center text-sm text-muted dark:border-white/15 dark:text-white/55">
            {locale === "es" ? "No hay servicios publicados en este momento." : "There are no published services right now."}
          </p>
        ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {services.map((s) => (
            <article key={s.slug} className="group overflow-hidden rounded-3xl border border-ink/8 bg-white transition hover:shadow-soft dark:border-white/10 dark:bg-[#171717]">
              <LocalLink href={`/servicios/${s.slug}`}>
                <Artwork icon={s.icon} tone={s.tone} label={pick(s.name, locale)} className="aspect-[16/9] w-full" />
              </LocalLink>
              <div className="p-6">
                <h2 className="font-serif text-2xl text-ink dark:text-white"><LocalLink href={`/servicios/${s.slug}`} className="hover:text-copper">{pick(s.name, locale)}</LocalLink></h2>
                <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">{pick(s.short, locale)}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-copper">{tr(ui.common.from, locale)} <strong>${s.priceFrom}</strong></span>
                  <LocalLink href={`/servicios/${s.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-ink dark:text-white">{tr(ui.common.view, locale)} <ArrowRight className="h-4 w-4" /></LocalLink>
                </div>
              </div>
            </article>
          ))}
        </div>
        )}
        {cta?.visible && (
          <div className="mt-12 rounded-3xl bg-ink p-8 text-center text-white">
            <h2 className="font-serif text-2xl">{pick(cta.title, locale)}</h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-white/70">{pick(cta.text, locale)}</p>
            <ButtonLink href={cta.ctaHref || "/solicitar-evento"} className="mt-5 text-white">{pick(cta.ctaLabel, locale) || tr(ui.services.requestQuote, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
          </div>
        )}
      </Container>
    </>
  );
}
