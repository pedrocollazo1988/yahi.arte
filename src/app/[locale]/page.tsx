import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, CalendarHeart, Check, Gift, HeartHandshake, MapPin, Sparkles, Truck } from "lucide-react";
import { combos, occasions, portfolio, products, services, testimonials } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdOrganization, jsonLdWebsite } from "@/lib/seo";
import { Artwork, Orchid } from "@/components/artwork";
import { Icon } from "@/components/icon";
import { ButtonLink, Container, OrchidDivider, SectionHeading, Stars } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { ProductCard } from "@/components/product-card";
import { ComboCard } from "@/components/combo-card";
import { JsonLd } from "@/components/json-ld";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Regalos y decoración de eventos en Cuba" : "Gifts and event decor in Cuba",
    description: loc === "es"
      ? "Flores, chocolates, combos y decoración artesanal para cumpleaños, bodas y fechas especiales. Entrega en Cuba y compra desde el exterior."
      : "Flowers, chocolates, gift sets and handmade decor for birthdays, weddings and special dates. Delivery in Cuba and orders from abroad.",
    locale: loc,
    path: `/${loc}`
  });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const featured = products.slice(0, 8);
  const topCombos = combos.slice(0, 3);
  const topServices = services.slice(0, 3);
  const gallery = portfolio.slice(0, 4);
  const reviews = testimonials.slice(0, 3);

  return (
    <>
      <JsonLd data={[jsonLdOrganization(), jsonLdWebsite()]} />

      <section className="relative overflow-hidden bg-ivory dark:bg-[#0d0d0d]">
        <div className="pointer-events-none absolute -right-24 top-0 hidden h-full w-[46%] bg-gradient-to-l from-candy/10 via-sun/10 to-transparent lg:block" />
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-candy/20 blur-3xl dark:bg-candy/25" />
        <div className="pointer-events-none absolute right-0 top-1/3 h-64 w-64 rounded-full bg-mint/20 blur-3xl dark:bg-mint/20" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-grape/15 blur-3xl dark:bg-grape/20" />
        <Image src="/logo.png" alt="" width={1000} height={1027} className="pointer-events-none absolute -left-16 bottom-0 hidden h-[115%] w-auto opacity-[0.05] lg:block dark:opacity-[0.05] dark:invert" />
        <Container className="relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-24">
          <div className="animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-candy/30 bg-gradient-to-r from-candy/10 via-sun/10 to-mint/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-candy dark:border-white/15 dark:bg-white/5 dark:text-mint">
              <Sparkles className="h-3.5 w-3.5" /> {tr(ui.home.heroEyebrow, locale)}
            </span>
            <h1 className="mt-5 font-serif text-4xl leading-[1.05] text-ink sm:text-6xl dark:text-white">
              {tr(ui.home.heroTitle, locale)}
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted dark:text-white/60">{tr(ui.home.heroText, locale)}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/catalogo" className="px-7 py-3.5">{tr(ui.common.buyGift, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
              <ButtonLink href="/solicitar-evento" variant="outline" className="px-7 py-3.5">{tr(ui.common.requestEvent, locale)}</ButtonLink>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              <div><p className="font-serif text-2xl text-candy dark:text-[#FF6BB5]">500+</p><p className="text-[11px] uppercase tracking-wide text-muted dark:text-white/50">{locale === "es" ? "regalos entregados" : "gifts delivered"}</p></div>
              <div><p className="flex items-center gap-1 font-serif text-2xl text-grape dark:text-[#A78BFA]">4.9 <Stars rating={5} /></p><p className="text-[11px] uppercase tracking-wide text-muted dark:text-white/50">{locale === "es" ? "valoración media" : "average rating"}</p></div>
              <div><p className="font-serif text-2xl text-mint dark:text-[#5EEAD4]">6</p><p className="text-[11px] uppercase tracking-wide text-muted dark:text-white/50">{locale === "es" ? "provincias" : "provinces"}</p></div>
            </div>
          </div>

          <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
            <Artwork icon="flower" tone="rose" className="aspect-[4/5] rounded-3xl shadow-[0_20px_50px_-20px_rgba(244,63,142,.55)]" />
            <div className="mt-10 space-y-3 sm:space-y-4">
              <Artwork icon="gift" tone="champagne" className="aspect-square rounded-3xl shadow-[0_20px_50px_-20px_rgba(255,193,69,.55)]" />
              <Artwork icon="cake" tone="sage" className="aspect-square rounded-3xl shadow-[0_20px_50px_-20px_rgba(45,212,191,.55)]" />
            </div>
            <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-xs font-medium text-ink shadow-soft dark:bg-[#1a1a1a] dark:text-white">
              <HeartHandshake className="h-4 w-4 text-candy" /> {locale === "es" ? "Hecho a mano en Cuba" : "Handmade in Cuba"}
            </div>
          </div>
        </Container>
      </section>

      <div className="border-y border-ink/8 bg-white dark:border-white/10 dark:bg-[#121212]">
        <Container className="grid grid-cols-2 gap-4 py-5 text-xs text-ink/70 sm:grid-cols-4 dark:text-white/60">
          {[
            { icon: Gift, text: locale === "es" ? "Regalos personalizados" : "Personalised gifts", color: "text-candy" },
            { icon: Truck, text: locale === "es" ? "Entrega por zona" : "Delivery by area", color: "text-sun" },
            { icon: Check, text: locale === "es" ? "Pagos locales y manuales" : "Local and manual payments", color: "text-mint" },
            { icon: CalendarHeart, text: locale === "es" ? "Entrega programada" : "Scheduled delivery", color: "text-grape" }
          ].map((item) => (
            <div key={item.text} className="flex items-center justify-center gap-2"><item.icon className={`h-4 w-4 ${item.color}`} />{item.text}</div>
          ))}
        </Container>
      </div>

      <Container className="py-16">
        <div className="grid gap-4 md:grid-cols-2">
          <LocalLink href="/catalogo" className="group relative overflow-hidden rounded-3xl">
            <Artwork icon="gift" tone="champagne" className="aspect-[16/9] w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 text-white sm:p-8">
              <h2 className="font-serif text-2xl sm:text-3xl">{tr(ui.home.shopCardTitle, locale)}</h2>
              <p className="mt-1 max-w-xs text-sm text-white/80">{tr(ui.home.shopCardText, locale)}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-candy-light">{tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
            </div>
          </LocalLink>
          <LocalLink href="/solicitar-evento" className="group relative overflow-hidden rounded-3xl">
            <Artwork icon="sparkles" tone="ink" className="aspect-[16/9] w-full" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/20 to-transparent" />
            <div className="absolute bottom-0 left-0 p-6 text-white sm:p-8">
              <h2 className="font-serif text-2xl sm:text-3xl">{tr(ui.home.eventCardTitle, locale)}</h2>
              <p className="mt-1 max-w-xs text-sm text-white/80">{tr(ui.home.eventCardText, locale)}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-candy-light">{tr(ui.common.requestEvent, locale)} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
            </div>
          </LocalLink>
        </div>
      </Container>

      <Container className="pb-4">
        <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-candy/25 bg-white/60 p-6 sm:flex-row sm:items-center dark:bg-white/5">
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 h-5 w-5 text-candy" />
            <div>
              <p className="font-serif text-lg text-ink dark:text-white">{tr(ui.home.zoneTitle, locale)}</p>
              <p className="text-sm text-muted dark:text-white/60">{tr(ui.home.zoneText, locale)}</p>
            </div>
          </div>
          <ButtonLink href="/catalogo" variant="outline">{tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
        </div>
      </Container>

      <Container className="py-16">
        <SectionHeading eyebrow={locale === "es" ? "Por ocasión" : "By occasion"} title={tr(ui.home.occasionsTitle, locale)} text={tr(ui.home.occasionsText, locale)} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {occasions.map((o) => (
            <LocalLink key={o.slug} href={`/catalogo?ocasion=${o.slug}`} className="group flex flex-col items-center gap-2 rounded-2xl border border-ink/8 bg-white p-5 text-center transition hover:-translate-y-1 hover:border-candy/40 hover:shadow-card dark:border-white/10 dark:bg-[#171717]">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-ivory text-candy transition group-hover:bg-candy group-hover:text-white dark:bg-white/5"><Icon name={o.icon} className="h-5 w-5" /></span>
              <span className="text-sm font-medium text-ink dark:text-white">{pick(o.name, locale)}</span>
            </LocalLink>
          ))}
          <LocalLink href="/catalogo" className="group flex flex-col items-center gap-2 rounded-2xl border border-candy/40 bg-candy/10 p-5 text-center transition hover:-translate-y-1 dark:bg-candy/5">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-gradient-to-r from-candy to-grape text-white"><ArrowRight className="h-5 w-5" /></span>
            <span className="text-sm font-medium text-candy">{tr(ui.common.viewAll, locale)}</span>
          </LocalLink>
        </div>
      </Container>

      <Container className="pb-16">
        <SectionHeading align="left" eyebrow={locale === "es" ? "Tienda" : "Shop"} title={tr(ui.home.featuredTitle, locale)} text={tr(ui.home.featuredText, locale)} action={<LocalLink href="/catalogo" className="inline-flex items-center gap-1 text-sm font-medium text-candy">{tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink>} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
        </div>
      </Container>

      <section className="bg-white py-16 dark:bg-[#111111]">
        <Container>
          <SectionHeading eyebrow={locale === "es" ? "Combos" : "Gift sets"} title={tr(ui.home.combosTitle, locale)} text={tr(ui.home.combosText, locale)} action={<LocalLink href="/combos" className="inline-flex items-center gap-1 text-sm font-medium text-candy">{tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink>} />
          <div className="grid gap-4 md:grid-cols-3">{topCombos.map((c) => <ComboCard key={c.id} combo={c} locale={locale} />)}</div>
        </Container>
      </section>

      <Container className="py-16">
        <SectionHeading eyebrow={locale === "es" ? "Eventos" : "Events"} title={tr(ui.home.servicesTitle, locale)} text={tr(ui.home.servicesText, locale)} />
        <div className="grid gap-4 md:grid-cols-3">
          {topServices.map((s) => (
            <LocalLink key={s.slug} href={`/servicios/${s.slug}`} className="group overflow-hidden rounded-2xl border border-ink/8 bg-white transition hover:-translate-y-1 hover:shadow-soft dark:border-white/10 dark:bg-[#171717]">
              <Artwork icon={s.icon} tone={s.tone} className="aspect-[16/10] w-full" />
              <div className="p-5">
                <h3 className="font-serif text-xl text-ink dark:text-white">{pick(s.name, locale)}</h3>
                <p className="mt-1 text-xs leading-relaxed text-muted dark:text-white/55">{pick(s.short, locale)}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-candy">{tr(ui.common.from, locale)} ${s.priceFrom} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
              </div>
            </LocalLink>
          ))}
        </div>
      </Container>

      <Container className="pb-16">
        <SectionHeading align="left" eyebrow={locale === "es" ? "Portafolio" : "Portfolio"} title={tr(ui.home.portfolioTitle, locale)} text={tr(ui.home.portfolioText, locale)} action={<LocalLink href="/portafolio" className="inline-flex items-center gap-1 text-sm font-medium text-candy">{tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink>} />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {gallery.map((item) => (
            <LocalLink key={item.id} href="/portafolio" className="group relative overflow-hidden rounded-2xl">
              <Artwork icon={item.icon} tone={item.tone} label={pick(item.title, locale)} className="aspect-square w-full transition duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent opacity-80" />
              <p className="absolute bottom-3 left-3 font-serif text-sm text-white">{pick(item.title, locale)}</p>
            </LocalLink>
          ))}
        </div>
      </Container>

      <Container className="pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-candy via-grape to-sky p-8 text-white sm:p-12">
          <Orchid className="pointer-events-none absolute -right-10 -top-10 h-64 w-auto text-white/10" />
          <div className="relative grid items-center gap-6 md:grid-cols-[1.5fr_1fr]">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-candy-light">{tr(ui.nav.giftFinder, locale)}</p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl">{tr(ui.home.giftFinderTitle, locale)}</h2>
              <p className="mt-2 max-w-lg text-sm text-white/70">{tr(ui.home.giftFinderText, locale)}</p>
            </div>
            <div className="md:text-right"><ButtonLink href="/regalo-ideal" className="text-white">{tr(ui.home.giftFinderCta, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink></div>
          </div>
        </div>
      </Container>

      <Container className="pb-16">
        <SectionHeading eyebrow={locale === "es" ? "Nuestro proceso" : "Our process"} title={tr(ui.home.processTitle, locale)} />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ui.process.steps.map((step, i) => (
            <div key={step.es} className="rounded-2xl border border-ink/8 bg-white p-5 dark:border-white/10 dark:bg-[#171717]">
              <span className="font-script text-3xl text-candy">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-2 text-sm font-medium text-ink dark:text-white">{pick(step, locale)}</p>
            </div>
          ))}
        </div>
      </Container>

      <section className="bg-white py-16 dark:bg-[#111111]">
        <Container>
          <SectionHeading eyebrow={locale === "es" ? "Testimonios" : "Reviews"} title={tr(ui.home.testimonialsTitle, locale)} />
          <div className="grid gap-4 md:grid-cols-3">
            {reviews.map((t) => (
              <figure key={t.id} className="rounded-2xl border border-ink/8 bg-ivory p-6 dark:border-white/10 dark:bg-white/5">
                <Stars rating={t.rating} />
                <blockquote className="mt-3 text-sm leading-relaxed text-ink/80 dark:text-white/70">“{pick(t.quote, locale)}”</blockquote>
                <figcaption className="mt-4 text-xs text-muted dark:text-white/50"><span className="font-semibold text-ink dark:text-white">{t.name}</span> · {pick(t.event, locale)}</figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      <Container className="py-16 text-center">
        <OrchidDivider />
        <h2 className="mt-6 font-serif text-3xl text-ink dark:text-white">{tr(ui.common.requestEvent, locale)}</h2>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted dark:text-white/60">{tr(ui.services.howText, locale)}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/solicitar-evento">{tr(ui.common.requestEvent, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
          <ButtonLink href="/contacto" variant="outline">{tr(ui.nav.contact, locale)}</ButtonLink>
        </div>
      </Container>
    </>
  );
}
