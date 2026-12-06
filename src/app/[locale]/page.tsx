import type { Metadata } from "next";
import { ArrowRight, CalendarHeart, Check, Gift, Globe, MapPin, Quote, Star, Truck } from "lucide-react";
import { occasions, type IconName, type Tone } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdOrganization, jsonLdWebsite } from "@/lib/seo";
import { Artwork, Orchid } from "@/components/artwork";
import { Icon } from "@/components/icon";
import { ButtonLink, Container, OrchidDivider, SectionHeading, Stars } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { ProductCard } from "@/components/product-card";
import { ComboCard } from "@/components/combo-card";
import { JsonLd } from "@/components/json-ld";
import { HeroSlideshow, type HeroSlide } from "@/components/hero-slideshow";
import { getSiteSections, getStoreCombos, getStorePortfolio, getStorePosts, getStoreServices, getHomeTestimonials, isPageEnabled, type SiteSection } from "@/lib/content-store";
import { getStoreProducts } from "@/lib/store";
import { occasionTheme } from "@/lib/occasion-theme";
import { cn } from "@/lib/utils";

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

type HeroStat = { value?: string; labelEs?: string; labelEn?: string };
type HeroSlideSetting = { src?: string; altEs?: string; altEn?: string; position?: string };
type TrustItem = { textEs?: string; textEn?: string };
type HomeCard = { titleEs?: string; titleEn?: string; textEs?: string; textEn?: string; href?: string; icon?: string; tone?: string; imageUrl?: string };
type ProcessStep = { es?: string; en?: string };

const defaultHeroSlides: (HeroSlideSetting & { altEs: string; altEn: string })[] = [
  { src: "/hero/flores.jpg", altEs: "Ramo de flores artesanal", altEn: "Handmade flower bouquet", position: "center 45%" },
  { src: "/hero/mesa.jpg", altEs: "Mesa decorada para una celebración", altEn: "Table set for a celebration", position: "center" },
  { src: "/hero/regalos.jpg", altEs: "Regalo con lazo dorado", altEn: "Gift with a gold ribbon", position: "center" },
  { src: "/hero/globos.jpg", altEs: "Globos para una fiesta", altEn: "Party balloons", position: "center" },
  { src: "/hero/pastel.jpg", altEs: "Pastel artesanal de chocolate", altEn: "Handmade chocolate cake", position: "center" }
];

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
const valueOr = (value: string | undefined, fallback: string) => (value?.trim() ? value : fallback);
const settingString = (settings: Record<string, unknown>, key: string) => String(settings[key] ?? "");

function GenericSection({ section, locale }: { section: SiteSection; locale: Locale }) {
  if (!section.title.es && !section.title.en) return null;
  return (
    <Container className="py-12">
      <SectionHeading eyebrow={pick(section.eyebrow, locale)} title={pick(section.title, locale)} text={pick(section.text, locale)} />
      {section.ctaHref && pick(section.ctaLabel, locale) && (
        <div className="text-center"><ButtonLink href={section.ctaHref}>{pick(section.ctaLabel, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink></div>
      )}
    </Container>
  );
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const es = locale === "es";
  const sections = await getSiteSections("home");
  const byKey = new Map(sections.map((section) => [section.sectionKey, section]));
  const isVisible = (key: string) => byKey.get(key)?.visible ?? false;
  const section = (key: string) => byKey.get(key);
  const known = new Set(["hero", "trust", "cards", "zone", "occasions", "featured", "combos", "services", "portfolio", "giftfinder", "process", "testimonials", "blog", "cta"]);
  const customSections = sections.filter((item) => item.visible && !known.has(item.sectionKey));

  const hero = section("hero") ?? sections[0];
  const trust = section("trust");
  const cards = section("cards");
  const zone = section("zone");
  const occasionsSection = section("occasions");
  const featuredSection = section("featured");
  const combosSection = section("combos");
  const servicesSection = section("services");
  const portfolioSection = section("portfolio");
  const giftfinder = section("giftfinder");
  const processSection = section("process");
  const testimonialsSection = section("testimonials");
  const blogSection = section("blog");
  const cta = section("cta");

  const [products, combos, services, portfolio, posts, blogEnabled, combosEnabled, servicesEnabled, portfolioEnabled] = await Promise.all([
    getStoreProducts(),
    getStoreCombos(),
    getStoreServices(),
    getStorePortfolio(),
    getStorePosts(3),
    isPageEnabled("blog"),
    isPageEnabled("combos"),
    isPageEnabled("services"),
    isPageEnabled("portfolio")
  ]);
  const featured = products.slice(0, Math.max(1, Number(featuredSection?.settings.limit) || 8));
  const topCombos = combos.slice(0, Math.max(1, Number(combosSection?.settings.limit) || 3));
  const topServices = services.slice(0, Math.max(1, Number(servicesSection?.settings.limit) || 3));
  const gallery = portfolio.slice(0, Math.max(1, Number(portfolioSection?.settings.limit) || 4));
  const blogPosts = posts.slice(0, Math.max(1, Number(blogSection?.settings.limit) || 3));
  const testimonials = testimonialsSection?.visible ? await getHomeTestimonials(testimonialsSection.settings) : null;

  const heroStats = asArray<HeroStat>(hero?.settings.stats)
    .map((stat) => ({ value: valueOr(stat.value, "—"), label: (es ? stat.labelEs : stat.labelEn) || "" }))
    .filter((stat) => stat.label);
  const configuredSlides = asArray<HeroSlideSetting>(hero?.settings.slides).filter((slide) => slide.src);
  const heroImageSlide = hero?.imageUrl
    ? [{ src: hero.imageUrl, altEs: "Yahi@rte", altEn: "Yahi@rte", position: "center" }, ...defaultHeroSlides]
    : defaultHeroSlides;
  const heroSlides: HeroSlide[] = (configuredSlides.length ? configuredSlides : heroImageSlide).map((slide) => ({
    src: String(slide.src),
    alt: (es ? slide.altEs : slide.altEn) || (es ? "Detalle artesanal de Yahi@rte" : "Handmade detail by Yahi@rte"),
    position: slide.position
  }));
  const trustItems = asArray<TrustItem>(trust?.settings.items);
  const homeCards = asArray<HomeCard>(cards?.settings.cards);
  const processSteps = asArray<ProcessStep>(processSection?.settings.steps);
  const stripHeroLocation = (text: string) => text.replace(/\s+(?:en|in)\s+[^,|]+$/i, "").trim();
  const heroBadge = stripHeroLocation(valueOr(settingString(hero?.settings ?? {}, es ? "badgeEs" : "badgeEn"), es ? "Hecho a mano" : "Handmade"));
  const heroSecondaryLabel = valueOr(settingString(hero?.settings ?? {}, es ? "secondaryCtaLabelEs" : "secondaryCtaLabelEn"), tr(ui.common.requestEvent, locale));
  const heroSecondaryHref = valueOr(settingString(hero?.settings ?? {}, "secondaryCtaHref"), "/solicitar-evento");

  return (
    <>
      <JsonLd data={[jsonLdOrganization(), jsonLdWebsite()]} />

      {isVisible("hero") && hero && (
        <HeroSlideshow
          locale={locale}
          eyebrow={stripHeroLocation(pick(hero.eyebrow, locale) || tr(ui.home.heroEyebrow, locale))}
          title={pick(hero.title, locale) || tr(ui.home.heroTitle, locale)}
          text={pick(hero.text, locale) || tr(ui.home.heroText, locale)}
          primaryLabel={pick(hero.ctaLabel, locale) || tr(ui.common.buyGift, locale)}
          primaryHref={hero.ctaHref || "/catalogo"}
          secondaryLabel={heroSecondaryLabel}
          secondaryHref={heroSecondaryHref}
          badge={heroBadge}
          stats={heroStats}
          slides={heroSlides}
        />
      )}

      {isVisible("trust") && trustItems.length > 0 && (
        <div className="border-y border-line bg-blush/45 dark:border-ivory/10 dark:bg-night-soft">
          <Container className="grid grid-cols-2 gap-3 py-5 text-xs text-ink/75 sm:grid-cols-4 dark:text-ivory/70">
            {trustItems.map((item, index) => {
              const icons = [Gift, Truck, Check, CalendarHeart];
              const ItemIcon = icons[index % icons.length];
              return (
                <div key={`${item.textEs}-${index}`} className="flex items-center justify-center gap-2.5 text-center">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-ivory text-orchid shadow-card dark:bg-ivory/10 dark:text-champagne">
                    <ItemIcon className="h-4 w-4" strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="max-w-[11rem] leading-snug">{es ? item.textEs : item.textEn}</span>
                </div>
              );
            })}
          </Container>
        </div>
      )}

      {isVisible("cards") && homeCards.length > 0 && (
        <Container className="py-16">
          <div className="grid gap-4 md:grid-cols-2">
            {homeCards.map((card, index) => (
              <LocalLink key={`${card.href}-${index}`} href={card.href || "/catalogo"} aria-label={es ? card.titleEs : card.titleEn} className="group relative overflow-hidden rounded-card border border-line/80 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift dark:border-ivory/10">
                {card.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={card.imageUrl} alt={es ? card.titleEs : card.titleEn} loading="lazy" className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <Artwork icon={(card.icon as IconName) || "gift"} tone={(card.tone as Tone) || (index === 0 ? "champagne" : "ink")} className="aspect-[16/9] w-full transition duration-500 group-hover:scale-[1.03]" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 text-ivory sm:p-8">
                  <div>
                    <h2 className="font-serif text-2xl sm:text-3xl">{es ? card.titleEs : card.titleEn}</h2>
                    <p className="mt-1 max-w-xs text-sm text-ivory/80">{es ? card.textEs : card.textEn}</p>
                  </div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-ivory/35 bg-ivory/10 text-ivory backdrop-blur transition group-hover:border-champagne group-hover:bg-champagne group-hover:text-ink" aria-hidden>
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
              </LocalLink>
            ))}
          </div>
        </Container>
      )}

      {isVisible("zone") && zone && (
        <Container className="pb-4">
          <div className="flex flex-col items-start justify-between gap-4 rounded-card border border-champagne/35 bg-blush/60 p-6 sm:flex-row sm:items-center dark:border-ivory/10 dark:bg-ivory/5">
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ivory text-orchid shadow-card dark:bg-ivory/10 dark:text-champagne">
                <MapPin className="h-5 w-5" strokeWidth={1.5} aria-hidden />
              </span>
              <div>
                <p className="font-serif text-xl text-ink dark:text-ivory">{pick(zone.title, locale)}</p>
                <p className="mt-1 text-sm text-muted dark:text-ivory/60">{pick(zone.text, locale)}</p>
              </div>
            </div>
            <ButtonLink href={zone.ctaHref || "/catalogo"} variant="outline">{pick(zone.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
          </div>
        </Container>
      )}

      {isVisible("occasions") && occasionsSection && (
        <Container className="py-16">
          <SectionHeading eyebrow={pick(occasionsSection.eyebrow, locale) || (es ? "Por ocasión" : "By occasion")} title={pick(occasionsSection.title, locale)} text={pick(occasionsSection.text, locale)} />
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {occasions.map((o) => (
              <LocalLink key={o.slug} href={`/catalogo?ocasion=${o.slug}`} className={cn("group flex min-w-[9.5rem] snap-start flex-col items-center gap-2.5 rounded-card border p-5 text-center shadow-card transition duration-200 hover:-translate-y-1 hover:shadow-lift sm:min-w-0", occasionTheme[o.slug] ?? "border-line bg-paper text-ink")}>
                <span className="grid h-12 w-12 place-items-center rounded-full bg-paper/70 text-current shadow-sm"><Icon name={o.icon} className="h-5 w-5" /></span>
                <span className="text-sm font-semibold leading-tight">{pick(o.name, locale)}</span>
              </LocalLink>
            ))}
            <LocalLink href="/catalogo" className="group flex min-w-[9.5rem] snap-start flex-col items-center gap-2.5 rounded-card border border-orchid/30 bg-orchid-soft/60 p-5 text-center text-orchid shadow-card transition duration-200 hover:-translate-y-1 hover:bg-orchid-soft hover:shadow-lift sm:min-w-0">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-orchid text-ivory shadow-sm"><ArrowRight className="h-5 w-5" /></span>
              <span className="text-sm font-semibold leading-tight">{tr(ui.common.viewAll, locale)}</span>
            </LocalLink>
          </div>
        </Container>
      )}

      {isVisible("featured") && featuredSection && featured.length > 0 && (
        <Container className="pb-16">
          <SectionHeading align="left" eyebrow={pick(featuredSection.eyebrow, locale) || (es ? "Tienda" : "Shop")} title={pick(featuredSection.title, locale)} text={pick(featuredSection.text, locale)} action={featuredSection.ctaHref ? <LocalLink href={featuredSection.ctaHref} className="inline-flex items-center gap-1 text-sm font-medium text-copper">{pick(featuredSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined} />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
          </div>
        </Container>
      )}

      {isVisible("combos") && combosEnabled && combosSection && topCombos.length > 0 && (
        <section className="content-auto border-y border-line bg-blush/45 py-16 dark:border-ivory/10 dark:bg-night-soft">
          <Container>
            <SectionHeading eyebrow={pick(combosSection.eyebrow, locale) || (es ? "Combos" : "Gift sets")} title={pick(combosSection.title, locale)} text={pick(combosSection.text, locale)} action={combosSection.ctaHref ? <LocalLink href={combosSection.ctaHref} className="inline-flex items-center gap-1 text-sm font-medium text-orchid hover:text-orchid-hover">{pick(combosSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined} />
            <div className="grid gap-4 md:grid-cols-3">{topCombos.map((c) => <ComboCard key={c.id} combo={c} locale={locale} />)}</div>
          </Container>
        </section>
      )}

      {isVisible("services") && servicesEnabled && servicesSection && topServices.length > 0 && (
        <Container className="py-16">
          <SectionHeading eyebrow={pick(servicesSection.eyebrow, locale) || (es ? "Eventos" : "Events")} title={pick(servicesSection.title, locale)} text={pick(servicesSection.text, locale)} />
          <div className="grid gap-4 md:grid-cols-3">
            {topServices.map((s) => (
              <LocalLink key={s.slug} href={`/servicios/${s.slug}`} className="group relative overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift dark:border-ivory/10">
                <Artwork icon={s.icon} tone={s.tone} className="aspect-[16/10] w-full transition duration-500 group-hover:scale-[1.03]" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-ivory">
                  <span className="inline-flex items-center rounded-full bg-champagne px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-ink">{tr(ui.common.from, locale)} ${s.priceFrom}</span>
                  <h3 className="mt-2 font-serif text-2xl">{pick(s.name, locale)}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ivory/75">{pick(s.short, locale)}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-champagne">{tr(ui.common.view, locale)} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
                </div>
              </LocalLink>
            ))}
          </div>
        </Container>
      )}

      {isVisible("portfolio") && portfolioEnabled && portfolioSection && gallery.length > 0 && (
        <Container className="pb-16">
          <SectionHeading align="left" eyebrow={pick(portfolioSection.eyebrow, locale) || (es ? "Portafolio" : "Portfolio")} title={pick(portfolioSection.title, locale)} text={pick(portfolioSection.text, locale)} action={portfolioSection.ctaHref ? <LocalLink href={portfolioSection.ctaHref} className="inline-flex items-center gap-1 text-sm font-medium text-copper">{pick(portfolioSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined} />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {gallery.map((item) => (
              <LocalLink key={item.id} href="/portafolio" className="group relative overflow-hidden rounded-card border border-line/70 shadow-card dark:border-ivory/10">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt={pick(item.title, locale)} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <Artwork icon={item.icon} tone={item.tone} label={pick(item.title, locale)} className="aspect-square w-full transition duration-500 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/5 to-transparent" />
                <p className="absolute bottom-3 left-3 right-3 font-serif text-base text-ivory">{pick(item.title, locale)}</p>
              </LocalLink>
            ))}
          </div>
        </Container>
      )}

      {isVisible("giftfinder") && giftfinder && (
        <section className="content-auto relative overflow-hidden border-y border-line bg-blush py-16 dark:border-ivory/10 dark:bg-night-soft">
          <Orchid className="pointer-events-none absolute -right-10 -top-14 h-80 w-auto text-orchid/[0.09] dark:text-champagne/10" />
          <Orchid className="pointer-events-none absolute -bottom-16 left-[6%] h-64 w-auto -rotate-12 text-orchid/[0.06] dark:text-champagne/[0.07]" />
          <Container className="relative">
            <div className="grid items-center gap-8 md:grid-cols-[1.45fr_1fr]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-orchid dark:text-champagne">{pick(giftfinder.eyebrow, locale)}</p>
                <h2 className="mt-3 max-w-xl font-serif text-[2.2rem] leading-[1.02] text-ink sm:text-5xl dark:text-ivory">{pick(giftfinder.title, locale)}</h2>
                <p className="mt-3 max-w-lg text-base leading-relaxed text-muted dark:text-ivory/65">{pick(giftfinder.text, locale)}</p>
              </div>
              <div className="md:text-right"><ButtonLink href={giftfinder.ctaHref || "/regalo-ideal"}>{pick(giftfinder.ctaLabel, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink></div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("process") && processSection && processSteps.length > 0 && (
        <Container className="pb-16">
          <SectionHeading eyebrow={pick(processSection.eyebrow, locale) || (es ? "Nuestro proceso" : "Our process")} title={pick(processSection.title, locale)} />
          <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-5 lg:gap-4">
            <span className="pointer-events-none absolute bottom-4 left-5 top-4 border-l border-dashed border-champagne/60 sm:hidden" aria-hidden />
            <span className="pointer-events-none absolute left-0 right-0 top-6 hidden border-t border-dashed border-champagne/60 lg:block" aria-hidden />
            {processSteps.map((step, i) => (
              <div key={`${step.es}-${i}`} className="relative flex gap-4 lg:block">
                <span className="relative z-10 grid h-12 w-12 shrink-0 place-items-center rounded-full border border-orchid/20 bg-orchid font-serif text-lg text-ivory shadow-card">{String(i + 1).padStart(2, "0")}</span>
                <p className="pt-2.5 text-sm font-medium leading-snug text-ink lg:mt-4 lg:pt-0 dark:text-ivory">{locale === "es" ? step.es : step.en}</p>
              </div>
            ))}
          </div>
        </Container>
      )}

      {isVisible("testimonials") && testimonialsSection && testimonials && testimonials.items.length > 0 && (
        <section className="content-auto bg-blush/40 py-16 dark:bg-night-soft">
          <Container>
            <SectionHeading eyebrow={pick(testimonialsSection.eyebrow, locale) || (es ? "Testimonios" : "Reviews")} title={pick(testimonialsSection.title, locale)} text={pick(testimonialsSection.text, locale)} />
            {testimonials.google?.rating ? (
              <div className="mb-7 flex flex-wrap items-center justify-center gap-3 text-sm text-muted dark:text-ivory/60">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/40 bg-ivory px-3.5 py-1.5 shadow-card dark:border-ivory/10 dark:bg-ivory/5">
                  <Star className="h-4 w-4 fill-champagne-deep text-champagne-deep" /> {testimonials.google.rating.toFixed(1)}
                  {testimonials.google.total ? <span className="text-xs">({testimonials.google.total} {es ? "reseñas" : "reviews"})</span> : null}
                </span>
                {testimonials.google.mapsUrl && <a href={testimonials.google.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-orchid hover:underline dark:text-champagne">{es ? "Ver en Google" : "View on Google"}</a>}
              </div>
            ) : null}
            <div className="grid gap-4 md:grid-cols-3">
              {testimonials.items.map((t) => (
                <figure key={t.id} className="relative rounded-card border border-line bg-ivory p-6 shadow-card dark:border-ivory/10 dark:bg-ivory/5">
                  <Quote className="absolute right-5 top-4 h-8 w-8 text-champagne/50" strokeWidth={1} aria-hidden />
                  <Stars rating={t.rating} />
                  <blockquote className="mt-3 font-serif text-lg leading-relaxed text-ink/85 dark:text-ivory/80">“{pick(t.quote, locale)}”</blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 border-t border-line/70 pt-4 text-xs text-muted dark:border-ivory/10 dark:text-ivory/50">
                    {t.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.avatarUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-blush font-serif text-base font-semibold text-orchid dark:bg-ivory/10 dark:text-champagne">{t.name.slice(0, 1)}</span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink dark:text-ivory">{t.name}</span>
                      <span className="mt-0.5 flex items-center gap-1.5">
                        {t.source === "google" && <Globe className="h-3 w-3 text-champagne-deep" aria-hidden />}
                        {t.source === "google" ? `Google${t.relativeTime ? ` · ${t.relativeTime}` : ""}` : pick(t.event, locale)}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Container>
        </section>
      )}

      {isVisible("blog") && blogEnabled && blogSection && blogPosts.length > 0 && (
        <Container className="py-16">
          <SectionHeading align="left" eyebrow={pick(blogSection.eyebrow, locale) || "Blog"} title={pick(blogSection.title, locale)} text={pick(blogSection.text, locale)} action={blogSection.ctaHref ? <LocalLink href={blogSection.ctaHref} className="inline-flex items-center gap-1 text-sm font-medium text-copper">{pick(blogSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined} />
          <div className="grid gap-4 md:grid-cols-3">
            {blogPosts.map((post) => (
              <LocalLink key={post.id} href={`/blog/${post.slug}`} className="group overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised">
                {post.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={post.coverImage} alt="" className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <Artwork icon="card" tone="blush" className="aspect-[16/10] w-full transition duration-500 group-hover:scale-[1.03]" />
                )}
                <div className="p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-orchid dark:text-champagne">{post.category ?? "Blog"}</p>
                  <h3 className="mt-1 font-serif text-2xl leading-tight text-ink dark:text-ivory">{post.title}</h3>
                  <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted dark:text-ivory/55">{post.excerpt}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-orchid dark:text-champagne">{tr(ui.common.view, locale)} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
                </div>
              </LocalLink>
            ))}
          </div>
        </Container>
      )}

      {customSections.map((item) => <GenericSection key={item.sectionKey} section={item} locale={locale} />)}

      {isVisible("cta") && cta && (
        <section className="relative overflow-hidden bg-ink py-16 text-center text-ivory sm:py-20">
          <Orchid className="pointer-events-none absolute -left-16 -top-16 h-80 w-auto text-ivory/[0.08]" />
          <Orchid className="pointer-events-none absolute -bottom-20 right-[6%] h-72 w-auto rotate-12 text-ivory/[0.06]" />
          <Container className="relative">
            <OrchidDivider className="text-champagne" />
            <h2 className="mx-auto mt-6 max-w-2xl font-serif text-[2.2rem] leading-[1.04] sm:text-5xl">{pick(cta.title, locale) || tr(ui.common.requestEvent, locale)}</h2>
            <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-ivory/65">{pick(cta.text, locale)}</p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <ButtonLink href={cta.ctaHref || "/solicitar-evento"} variant="light">{pick(cta.ctaLabel, locale) || tr(ui.common.requestEvent, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
              {settingString(cta.settings, "secondaryCtaHref") && <ButtonLink href={settingString(cta.settings, "secondaryCtaHref")} variant="glass">{valueOr(settingString(cta.settings, es ? "secondaryCtaLabelEs" : "secondaryCtaLabelEn"), tr(ui.nav.contact, locale))}</ButtonLink>}
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
