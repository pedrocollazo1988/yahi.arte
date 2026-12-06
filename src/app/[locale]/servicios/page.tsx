import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarCheck, MessageCircle, Sparkles } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdService } from "@/lib/seo";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";
import { getSiteSections, getStoreServices, isPageEnabled } from "@/lib/content-store";
import { pageImage, serviceImage } from "@/lib/page-images";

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
  const list = byKey.get("list");
  const stepsSection = byKey.get("steps");
  const cta = byKey.get("cta");
  const customSteps = Array.isArray(stepsSection?.settings.steps) ? (stepsSection.settings.steps as { es?: string; en?: string; textEs?: string; textEn?: string }[]) : [];
  const steps = [
    { icon: MessageCircle, title: locale === "es" ? "Cuéntanos tu idea" : "Tell us your idea", text: locale === "es" ? "Comparte fecha, lugar, invitados y el estilo que imaginas." : "Share the date, place, guests and the style you imagine." },
    { icon: Sparkles, title: locale === "es" ? "Diseñamos la propuesta" : "We design the proposal", text: locale === "es" ? "Creamos una propuesta visual y un presupuesto claro, sin sorpresas." : "We create a visual proposal and a clear quote, with no surprises." },
    { icon: CalendarCheck, title: locale === "es" ? "Montamos tu evento" : "We set up your event", text: locale === "es" ? "Nuestro equipo coordina y monta cada detalle el día señalado." : "Our team coordinates and sets up every detail on the day." }
  ].map((step, index) => ({
    ...step,
    title: (locale === "es" ? customSteps[index]?.es : customSteps[index]?.en) || step.title,
    text: (locale === "es" ? customSteps[index]?.textEs : customSteps[index]?.textEn) || step.text
  }));

  return (
    <>
      <JsonLd data={services.map((s) => jsonLdService({ name: pick(s.name, locale), description: pick(s.description, locale), slug: s.slug, priceFrom: s.priceFrom }))} />
      {hero?.visible && (
        <PageIntro
          locale={locale}
          eyebrow={pick(hero.eyebrow, locale)}
          title={pick(hero.title, locale)}
          text={pick(hero.text, locale)}
          breadcrumb={[{ label: tr(ui.nav.services, locale) }]}
          actions={
            <>
              <ButtonLink href="/solicitar-evento">{tr(ui.services.requestQuote, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href="/portafolio" variant="outline">{tr(ui.nav.portfolio, locale)}</ButtonLink>
            </>
          }
          imageUrl={hero.imageUrl || pageImage("services")}
          imageAlt={pick(hero.title, locale)}
          visual={{ icons: ["flower", "sparkles"], tones: ["rose", "sage"], badge: locale === "es" ? "Eventos con alma" : "Events with soul", stat: "15", statLabel: locale === "es" ? "provincias" : "provinces" }}
        />
      )}

      <Container className="py-12">
        {(!list || list.visible) && (services.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink/15 p-10 text-center text-sm text-muted dark:border-ivory/15 dark:text-ivory/55">
            {locale === "es" ? "No hay servicios publicados en este momento." : "There are no published services right now."}
          </p>
        ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {services.map((s, index) => (
            <article key={s.slug} data-reveal style={{ animationDelay: `${Math.min(index, 6) * 70}ms` }} className="group overflow-hidden rounded-[1.35rem] border border-ink/8 bg-paper shadow-card transition hover:-translate-y-1 hover:border-copper/25 hover:shadow-soft dark:border-ivory/10 dark:bg-night-raised">
              <LocalLink href={`/servicios/${s.slug}`} className="relative block overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={serviceImage(s.slug, index)} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                <span className="absolute bottom-4 left-4 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-ink shadow-sm backdrop-blur dark:bg-night/50 dark:text-ivory">{locale === "es" ? "Ver servicio" : "View service"}</span>
              </LocalLink>
              <div className="p-6">
                <h2 className="font-serif text-2xl text-ink dark:text-ivory"><LocalLink href={`/servicios/${s.slug}`} className="transition hover:text-copper">{pick(s.name, locale)}</LocalLink></h2>
                <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{pick(s.short, locale)}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm text-copper">{tr(ui.common.from, locale)} <strong className="font-serif text-xl">${s.priceFrom}</strong></span>
                  <LocalLink href={`/servicios/${s.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-ink transition group-hover:text-copper dark:text-ivory">{tr(ui.common.view, locale)} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></LocalLink>
                </div>
              </div>
            </article>
          ))}
        </div>
        ))}

        {stepsSection?.visible && (
          <div className="mt-14">
            <SectionHeading eyebrow={pick(stepsSection.eyebrow, locale)} title={pick(stepsSection.title, locale)} text={pick(stepsSection.text, locale)} />
            <div className="grid gap-4 sm:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.title} data-reveal style={{ animationDelay: `${index * 80}ms` }} className="relative rounded-2xl border border-ink/8 bg-paper/70 p-5 dark:border-ivory/10 dark:bg-paper/5">
                  <span className="absolute right-4 top-4 font-serif text-4xl text-copper/15">0{index + 1}</span>
                  <step.icon className="h-5 w-5 text-copper" aria-hidden />
                  <p className="mt-3 font-serif text-lg text-ink dark:text-ivory">{step.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted dark:text-ivory/55">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {cta?.visible && (
          <div className="mt-12">
            <PageCta
              locale={locale}
              eyebrow={locale === "es" ? "Hablemos de tu evento" : "Let's talk about your event"}
              title={pick(cta.title, locale)}
              text={pick(cta.text, locale)}
              primary={{ href: cta.ctaHref || "/solicitar-evento", label: pick(cta.ctaLabel, locale) || tr(ui.services.requestQuote, locale) }}
              secondary={{ href: "/portafolio", label: tr(ui.nav.portfolio, locale) }}
            />
          </div>
        )}
      </Container>
    </>
  );
}
