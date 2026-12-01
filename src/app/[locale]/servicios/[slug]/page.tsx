import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { portfolio, services } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb, jsonLdService } from "@/lib/seo";
import { Artwork } from "@/components/artwork";
import { ButtonLink, Container, OrchidDivider } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const service = services.find((s) => s.slug === slug);
  if (!service) return {};
  return buildMetadata({ title: pick(service.name, loc), description: pick(service.short, loc), locale: loc, path: `/${loc}/servicios/${slug}` });
}

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export default async function ServicePage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const service = services.find((s) => s.slug === slug);
  if (!service) notFound();
  const gallery = portfolio.slice(0, 4);

  return (
    <>
      <JsonLd data={[jsonLdService({ name: pick(service.name, locale), description: pick(service.description, locale), slug, priceFrom: service.priceFrom }), jsonLdBreadcrumb([{ name: tr(ui.nav.home, locale), path: `/${locale}` }, { name: tr(ui.nav.services, locale), path: `/${locale}/servicios` }, { name: pick(service.name, locale), path: `/${locale}/servicios/${slug}` }])]} />
      <Container className="py-10">
        <nav aria-label="Breadcrumb" className="text-xs text-muted dark:text-white/50">
          <LocalLink href="/" className="hover:text-champagne">{tr(ui.nav.home, locale)}</LocalLink> <span aria-hidden>/</span>
          <LocalLink href="/servicios" className="hover:text-champagne"> {tr(ui.nav.services, locale)}</LocalLink> <span aria-hidden>/</span>
          <span className="text-ink dark:text-white"> {pick(service.name, locale)}</span>
        </nav>
        <div className="mt-6 grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-champagne">{tr(ui.nav.services, locale)}</p>
            <h1 className="mt-2 font-serif text-4xl text-ink dark:text-white">{pick(service.name, locale)}</h1>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-white/60">{pick(service.description, locale)}</p>
            <p className="mt-4 text-sm text-champagne">{tr(ui.services.priceFrom, locale)} <strong className="font-serif text-2xl">${service.priceFrom}</strong></p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/solicitar-evento">{tr(ui.services.requestQuote, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href="/portafolio" variant="outline">{tr(ui.nav.portfolio, locale)}</ButtonLink>
            </div>
          </div>
          <Artwork icon={service.icon} tone={service.tone} label={pick(service.name, locale)} className="aspect-[4/3] rounded-3xl shadow-soft" />
        </div>

        <div className="mt-14 grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-2xl text-ink dark:text-white">{tr(ui.services.includes, locale)}</h2>
            <ul className="mt-4 space-y-2.5">
              {service.includes.map((it) => <li key={pick(it, "es")} className="flex items-center gap-3 text-sm text-ink/80 dark:text-white/70"><span className="grid h-6 w-6 place-items-center rounded-full bg-champagne/10 text-champagne"><Check className="h-3.5 w-3.5" /></span>{pick(it, locale)}</li>)}
            </ul>
          </div>
          <div className="rounded-3xl border border-champagne/25 bg-white/60 p-6 dark:bg-white/5">
            <h2 className="font-serif text-2xl text-ink dark:text-white">{tr(ui.services.howTitle, locale)}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-white/60">{tr(ui.services.howText, locale)}</p>
            <OrchidDivider className="my-5" />
            <ButtonLink href="/solicitar-evento" variant="outline">{tr(ui.services.availability, locale)}</ButtonLink>
          </div>
        </div>

        <h2 className="mt-14 font-serif text-2xl text-ink dark:text-white">{tr(ui.services.gallery, locale)}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {gallery.map((item) => (
            <div key={item.id} className="relative overflow-hidden rounded-2xl">
              <Artwork icon={item.icon} tone={item.tone} label={pick(item.title, locale)} className="aspect-square w-full" />
              <p className="absolute bottom-3 left-3 font-serif text-sm text-white drop-shadow">{pick(item.title, locale)}</p>
            </div>
          ))}
        </div>
      </Container>
    </>
  );
}
