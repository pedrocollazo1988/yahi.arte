import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb, jsonLdService } from "@/lib/seo";
import { Artwork } from "@/components/artwork";
import { ButtonLink, Container, OrchidDivider } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { JsonLd } from "@/components/json-ld";
import { getStorePortfolio, getStoreService, isPageEnabled } from "@/lib/content-store";
import { serviceImage } from "@/lib/page-images";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const service = await getStoreService(slug);
  if (!service) return {};
  return buildMetadata({ title: pick(service.name, loc), description: pick(service.short, loc), locale: loc, path: `/${loc}/servicios/${slug}` });
}

export default async function ServicePage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("services"))) notFound();
  const [service, portfolio] = await Promise.all([getStoreService(slug), getStorePortfolio()]);
  if (!service) notFound();
  const gallery = portfolio.slice(0, 4);

  return (
    <>
      <JsonLd data={[jsonLdService({ name: pick(service.name, locale), description: pick(service.description, locale), slug, priceFrom: service.priceFrom, locale }), jsonLdBreadcrumb([{ name: tr(ui.nav.home, locale), path: `/${locale}` }, { name: tr(ui.nav.services, locale), path: `/${locale}/servicios` }, { name: pick(service.name, locale), path: `/${locale}/servicios/${slug}` }])]} />
      <PageIntro
        locale={locale}
        eyebrow={tr(ui.nav.services, locale)}
        title={pick(service.name, locale)}
        text={pick(service.description, locale)}
        breadcrumb={[{ label: tr(ui.nav.services, locale), href: "/servicios" }, { label: pick(service.name, locale) }]}
        actions={
          <>
            <ButtonLink href="/solicitar-evento">{tr(ui.services.requestQuote, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
            <ButtonLink href="/portafolio" variant="outline">{tr(ui.nav.portfolio, locale)}</ButtonLink>
          </>
        }
        imageUrl={service.imageUrl || serviceImage(slug)}
        imageAlt={pick(service.name, locale)}
        visual={{ icons: [service.icon, "sparkles"], tones: [service.tone, "champagne"], badge: tr(ui.nav.services, locale), stat: service.priceFrom > 0 ? `$${service.priceFrom}` : (locale === "es" ? "A medida" : "Tailored"), statLabel: service.priceFrom > 0 ? tr(ui.services.priceFrom, locale) : (locale === "es" ? "Precio a consultar" : "Price on request") }}
      >
        <p className="inline-flex items-baseline gap-2 text-sm text-copper">{service.priceFrom > 0 ? <>{tr(ui.services.priceFrom, locale)} <strong className="font-serif text-3xl">${service.priceFrom}</strong></> : <strong className="font-serif text-2xl">{locale === "es" ? "Precio a consultar" : "Price on request"}</strong>}</p>
      </PageIntro>

      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 className="font-serif text-2xl text-ink dark:text-ivory">{tr(ui.services.includes, locale)}</h2>
            <ul className="mt-4 space-y-2.5">
              {service.includes.map((it) => <li key={pick(it, "es")} className="flex items-center gap-3 text-sm text-ink/80 dark:text-ivory/70"><span className="grid h-6 w-6 place-items-center rounded-full bg-copper/10 text-copper"><Check className="h-3.5 w-3.5" /></span>{pick(it, locale)}</li>)}
            </ul>
          </div>
          <div className="rounded-card border border-copper/25 bg-paper/60 p-6 dark:bg-paper/5">
            <h2 className="font-serif text-2xl text-ink dark:text-ivory">{tr(ui.services.howTitle, locale)}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted dark:text-ivory/60">{tr(ui.services.howText, locale)}</p>
            <OrchidDivider className="my-5" />
            <ButtonLink href="/solicitar-evento" variant="outline">{tr(ui.services.availability, locale)}</ButtonLink>
          </div>
        </div>

        <h2 className="mt-14 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.services.gallery, locale)}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {gallery.map((item, index) => (
            <div key={item.id} data-reveal style={{ animationDelay: `${index * 60}ms` }} className="group relative overflow-hidden rounded-card shadow-card">
              {item.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.imageUrl} alt={pick(item.title, locale)} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
              ) : (
                <Artwork icon={item.icon} tone={item.tone} label={pick(item.title, locale)} className="aspect-square w-full transition duration-500 group-hover:scale-105" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/0 to-transparent opacity-80 transition group-hover:opacity-100" aria-hidden />
              <p className="absolute bottom-3 left-3 font-serif text-sm text-ivory drop-shadow">{pick(item.title, locale)}</p>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <PageCta
            locale={locale}
            eyebrow={locale === "es" ? "Diseñemos tu evento" : "Let's design your event"}
            title={locale === "es" ? "Hagamos que tu celebración se sienta como tú" : "Let's make your celebration feel like you"}
            text={locale === "es" ? "Cuéntanos la fecha y el lugar. Te enviamos una propuesta con disponibilidad y presupuesto." : "Tell us the date and place. We will send a proposal with availability and a quote."}
            primary={{ href: "/solicitar-evento", label: tr(ui.services.requestQuote, locale) }}
            secondary={{ href: "/portafolio", label: tr(ui.nav.portfolio, locale) }}
          />
        </div>
      </Container>
    </>
  );
}
