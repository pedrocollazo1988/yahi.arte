import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { services } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdService } from "@/lib/seo";
import { Artwork } from "@/components/artwork";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";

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
  return (
    <>
      <JsonLd data={services.map((s) => jsonLdService({ name: pick(s.name, locale), description: pick(s.description, locale), slug: s.slug, priceFrom: s.priceFrom }))} />
      <Container className="py-12">
        <SectionHeading eyebrow={tr(ui.nav.services, locale)} title={tr(ui.services.title, locale)} text={tr(ui.services.subtitle, locale)} />
        <div className="grid gap-6 md:grid-cols-2">
          {services.map((s) => (
            <article key={s.slug} className="group overflow-hidden rounded-3xl border border-ink/8 bg-white transition hover:shadow-soft dark:border-white/10 dark:bg-[#171717]">
              <LocalLink href={`/servicios/${s.slug}`}>
                <Artwork icon={s.icon} tone={s.tone} label={pick(s.name, locale)} className="aspect-[16/9] w-full" />
              </LocalLink>
              <div className="p-6">
                <h2 className="font-serif text-2xl text-ink dark:text-white"><LocalLink href={`/servicios/${s.slug}`} className="hover:text-champagne">{pick(s.name, locale)}</LocalLink></h2>
                <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">{pick(s.short, locale)}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-champagne">{tr(ui.common.from, locale)} <strong>${s.priceFrom}</strong></span>
                  <LocalLink href={`/servicios/${s.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-ink dark:text-white">{tr(ui.common.view, locale)} <ArrowRight className="h-4 w-4" /></LocalLink>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-12 rounded-3xl bg-ink p-8 text-center text-white dark:bg-[#171717]">
          <h2 className="font-serif text-2xl">{tr(ui.common.requestEvent, locale)}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-white/70">{tr(ui.services.howText, locale)}</p>
          <ButtonLink href="/solicitar-evento" className="mt-5 bg-champagne text-ink hover:bg-champagne-light">{tr(ui.services.requestQuote, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
        </div>
      </Container>
    </>
  );
}
