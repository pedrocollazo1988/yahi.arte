import type { Metadata } from "next";
import { ArrowRight, CalendarCheck, HandHeart, MapPin, ShieldCheck, Truck } from "lucide-react";
import { occasions, type IconName, type Tone } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdOrganization, jsonLdWebsite } from "@/lib/seo";
import { Artwork, Orchid } from "@/components/artwork";
import { Icon } from "@/components/icon";
import { ButtonLink, Container, SectionHeading } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { ProductCard } from "@/components/product-card";
import { ComboCard } from "@/components/combo-card";
import { JsonLd } from "@/components/json-ld";
import { HeroSlideshow, type HeroSlide } from "@/components/hero-slideshow";
import { TestimonialCarousel } from "@/components/testimonial-carousel";
import { PortfolioCarousel } from "@/components/portfolio-carousel";
import { EventInquiry } from "@/components/event-inquiry";
import { getSiteSections, getStoreCombos, getStorePortfolio, getStorePosts, getStoreServices, getHomeTestimonials, isPageEnabled, type SiteSection } from "@/lib/content-store";
import { getStoreProducts } from "@/lib/store";
import { pageImage, postFallbackImage, serviceImage } from "@/lib/page-images";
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
    <Container className="py-16">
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
  const known = new Set(["hero", "trust", "cards", "zone", "occasions", "featured", "combos", "services", "portfolio", "giftfinder", "process", "testimonials", "blog", "about", "event", "cta"]);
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
  const aboutSection = section("about");
  const eventSection = section("event");
  const cta = section("cta");

  const [products, combos, services, portfolio, posts, blogEnabled, combosEnabled, servicesEnabled, portfolioEnabled] = await Promise.all([
    getStoreProducts(),
    getStoreCombos(),
    getStoreServices(),
    getStorePortfolio(),
    getStorePosts(3, locale),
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
    .filter((stat) => stat.label && !["500+", "4.9", "15+"].includes(stat.value));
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
  const categoryCards: HomeCard[] = [
    ...homeCards,
    {
      titleEs: "Combos de regalo",
      titleEn: "Gift sets",
      textEs: "Cajas con varios detalles listos para regalar.",
      textEn: "Boxes with several gifts ready to give.",
      href: "/combos",
      imageUrl: pageImage("combos")
    },
    {
      titleEs: "Cumpleaños",
      titleEn: "Birthdays",
      textEs: "Flores, dulces y detalles para soplar las velas.",
      textEn: "Flowers, sweets and details to blow out the candles.",
      href: "/catalogo?ocasion=cumpleanos",
      imageUrl: "/hero/pastel.jpg"
    },
    {
      titleEs: "Bodas y parejas",
      titleEn: "Weddings & couples",
      textEs: "Ramos, regalos y decoración para decir sí.",
      textEn: "Bouquets, gifts and decor for the big yes.",
      href: "/catalogo?ocasion=aniversario",
      imageUrl: "/hero/mesa.jpg"
    },
    {
      titleEs: "Bebés y baby showers",
      titleEn: "Babies & showers",
      textEs: "Detalles suaves para dar la bienvenida.",
      textEn: "Soft details to welcome the new arrival.",
      href: "/catalogo?ocasion=bautizo",
      imageUrl: "/hero/globos.jpg"
    }
  ];
  const processSteps = asArray<ProcessStep>(processSection?.settings.steps);
  const stripHeroLocation = (text: string) => text.replace(/\s+(?:en|in)\s+[^,|]+$/i, "").trim();
  const heroBadge = stripHeroLocation(valueOr(settingString(hero?.settings ?? {}, es ? "badgeEs" : "badgeEn"), es ? "Hecho a mano" : "Handmade"));
  const heroSecondaryLabel = valueOr(settingString(hero?.settings ?? {}, es ? "secondaryCtaLabelEs" : "secondaryCtaLabelEn"), tr(ui.common.requestEvent, locale));
  const heroSecondaryHref = valueOr(settingString(hero?.settings ?? {}, "secondaryCtaHref"), "/solicitar-evento");

  const copy = es
    ? { categories: "Compra por categoría", categoriesEyebrow: "Categorías", viewMore: "Ver más", personalEyebrow: "Toque personal", servicesEyebrow: "Decoración y eventos", servicesCta: "Solicitar una propuesta", aboutEyebrow: "Sobre nosotros" }
    : { categories: "Shop by category", categoriesEyebrow: "Categories", viewMore: "View more", personalEyebrow: "Personal touch", servicesEyebrow: "Decor and events", servicesCta: "Request a proposal", aboutEyebrow: "About us" };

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
        <section className="border-y border-line bg-paper dark:border-ivory/10 dark:bg-night-soft">
          <Container>
            <div className="grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x dark:divide-ivory/10">
              {trustItems.map((item, index) => {
                const icons = [HandHeart, Truck, ShieldCheck, CalendarCheck];
                const ItemIcon = icons[index % icons.length];
                return (
                  <div key={`${item.textEs}-${index}`} className="flex items-center gap-3 px-2 py-4 sm:justify-center sm:px-4">
                    <ItemIcon className="h-5 w-5 shrink-0 text-champagne-deep dark:text-champagne" strokeWidth={1.5} aria-hidden />
                    <span className="text-[11.5px] leading-snug text-ink/75 dark:text-ivory/70">{es ? item.textEs : item.textEn}</span>
                  </div>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {isVisible("cards") && homeCards.length > 0 && (
        <section className="py-16 sm:py-20">
          <Container>
            <SectionHeading align="left" index="01" eyebrow={copy.categoriesEyebrow} title={copy.categories} />
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {categoryCards.map((card, index) => (
                <LocalLink key={`${card.href}-${index}`} href={card.href || "/catalogo"} className={cn("group flex flex-col overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised", index === 0 && "col-span-2 lg:col-span-1")}>
                  <div className="relative overflow-hidden">
                    {card.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={card.imageUrl} alt={es ? card.titleEs : card.titleEn} loading="lazy" className={cn("w-full photo-warm object-cover transition duration-500 group-hover:scale-[1.03]", index === 0 ? "aspect-[16/10] lg:aspect-square" : "aspect-square")} />
                    ) : (
                      <Artwork icon={(card.icon as IconName) || "gift"} tone={(card.tone as Tone) || (index === 0 ? "champagne" : "ink")} className={cn("w-full transition duration-500 group-hover:scale-[1.03]", index === 0 ? "aspect-[16/10] lg:aspect-square" : "aspect-square")} />
                    )}
                    <span className="absolute left-4 top-4 bg-ivory/90 px-2 py-1 text-[10px] font-semibold tracking-[0.18em] text-forest">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
                    <h2 className="text-[12px] font-semibold uppercase tracking-[0.2em] text-ink dark:text-ivory">{es ? card.titleEs : card.titleEn}</h2>
                    <p className="text-sm leading-relaxed text-muted dark:text-ivory/55">{es ? card.textEs : card.textEn}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-2 text-xs font-semibold text-mauve-deep transition group-hover:text-forest dark:text-champagne">
                      {copy.viewMore} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden />
                    </span>
                  </div>
                </LocalLink>
              ))}
            </div>
          </Container>
        </section>
      )}

      {isVisible("zone") && zone && (
        <Container className="pb-4">
          <div className="flex flex-col items-start justify-between gap-4 border-y border-line py-4 sm:flex-row sm:items-center dark:border-ivory/10">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne-deep dark:text-champagne" strokeWidth={1.5} aria-hidden />
              <div>
                <p className="text-sm font-semibold text-ink dark:text-ivory">{pick(zone.title, locale)}</p>
                <p className="mt-0.5 text-xs text-muted dark:text-ivory/60">{pick(zone.text, locale)}</p>
              </div>
            </div>
            <ButtonLink href={zone.ctaHref || "/catalogo"} variant="ghost">{pick(zone.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-3.5 w-3.5" /></ButtonLink>
          </div>
        </Container>
      )}

      {isVisible("occasions") && occasionsSection && (
        <section className="py-14 sm:py-16">
          <Container>
            <SectionHeading eyebrow={pick(occasionsSection.eyebrow, locale) || (es ? "Por ocasión" : "By occasion")} title={pick(occasionsSection.title, locale)} text={pick(occasionsSection.text, locale)} />
            <div className="flex flex-wrap justify-center gap-2.5 pb-3">
              {occasions.map((o) => (
                <LocalLink key={o.slug} href={`/catalogo?ocasion=${o.slug}`} className="group inline-flex min-h-11 items-center gap-2.5 rounded-full border border-line bg-paper px-4 py-2.5 text-xs font-medium text-ink transition hover:-translate-y-0.5 hover:border-forest/40 hover:shadow-card dark:border-ivory/15 dark:bg-night-raised dark:text-ivory">
                  <Icon name={o.icon} className="h-4 w-4 text-champagne-deep" />
                  {pick(o.name, locale)}
                </LocalLink>
              ))}
              <LocalLink href="/catalogo" className="inline-flex min-h-11 items-center gap-2 rounded-full border border-forest bg-forest px-4 py-2.5 text-xs font-semibold text-ivory transition hover:bg-forest-deep">
                {tr(ui.common.viewAll, locale)} <ArrowRight className="h-3.5 w-3.5" />
              </LocalLink>
            </div>
          </Container>
        </section>
      )}

      {isVisible("featured") && featuredSection && featured.length > 0 && (
        <section className="border-y border-line bg-paper py-16 sm:py-20 dark:border-ivory/10 dark:bg-night-soft">
          <Container>
            <SectionHeading
              align="left"
              index="02"
              eyebrow={pick(featuredSection.eyebrow, locale) || (es ? "Tienda" : "Shop")}
              title={pick(featuredSection.title, locale)}
              text={pick(featuredSection.text, locale)}
              action={featuredSection.ctaHref ? <LocalLink href={featuredSection.ctaHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-mauve-deep hover:text-forest dark:text-champagne">{pick(featuredSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined}
            />
            <div className="grid gap-4 sm:gap-5 lg:grid-cols-12">
              <div className="lg:col-span-5">{featured[0] && <ProductCard product={featured[0]} locale={locale} variant="feature" />}</div>
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-7 lg:grid-cols-3">
                {featured.slice(1, 7).map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
              </div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("combos") && combosEnabled && combosSection && topCombos.length > 0 && (
        <section className="bg-ivory py-16 sm:py-20 dark:bg-night-raised">
          <Container>
            <SectionHeading
              align="left"
              index="03"
              eyebrow={pick(combosSection.eyebrow, locale) || (es ? "Combos" : "Gift sets")}
              title={pick(combosSection.title, locale)}
              text={pick(combosSection.text, locale)}
              action={combosSection.ctaHref ? <LocalLink href={combosSection.ctaHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-mauve-deep hover:text-forest dark:text-champagne">{pick(combosSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined}
            />
            <div className="grid gap-4 md:grid-cols-3">{topCombos.map((c) => <ComboCard key={c.id} combo={c} locale={locale} />)}</div>
          </Container>
        </section>
      )}

      {isVisible("giftfinder") && giftfinder && (
        <section className="relative overflow-hidden bg-sand/35 py-16 sm:py-20 dark:bg-night-soft">
          <Orchid className="pointer-events-none absolute -right-12 -top-16 h-80 w-auto text-forest/[0.07] dark:text-ivory/[0.05]" />
          <Container className="relative">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="relative lg:col-span-6">
                <span className="pointer-events-none absolute -left-3 -top-3 h-24 w-24 border-l border-t border-champagne/60" aria-hidden />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pageImage("about")} alt={es ? "Detalle de un regalo hecho a mano" : "A handmade gift detail"} loading="lazy" className="aspect-[5/4] w-full rounded-card photo-warm object-cover shadow-card" />
                <span className="pointer-events-none absolute -bottom-3 -right-3 h-24 w-24 border-b border-r border-champagne/60" aria-hidden />
              </div>
              <div className="lg:col-span-6 lg:pl-6">
                <span className="eyebrow text-mauve-deep">{copy.personalEyebrow}</span>
                <h2 className="mt-4 max-w-lg font-serif text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.06] text-ink dark:text-ivory">{pick(giftfinder.title, locale)}</h2>
                <p className="mt-4 max-w-md text-[15px] leading-relaxed text-muted dark:text-ivory/65">{pick(giftfinder.text, locale)}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <ButtonLink href={giftfinder.ctaHref || "/regalo-ideal"}>{pick(giftfinder.ctaLabel, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
                  <ButtonLink href="/solicitar-evento" variant="outline">{tr(ui.common.requestEvent, locale)}</ButtonLink>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("services") && servicesEnabled && servicesSection && topServices.length > 0 && (
        <section className="relative overflow-hidden bg-plum py-16 text-ivory sm:py-20">
          <Orchid className="pointer-events-none absolute -bottom-16 -left-10 h-72 w-auto text-ivory/[0.06]" />
          <Container className="relative">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
                  <span className="num-editorial text-champagne">04</span>
                  <span className="h-px w-6 bg-champagne/60" aria-hidden />
                  <span className="eyebrow-plain text-champagne/90">{pick(servicesSection.eyebrow, locale) || copy.servicesEyebrow}</span>
                </div>
                <h2 className="mt-4 font-serif text-[clamp(1.9rem,3.4vw,2.7rem)] leading-[1.06]">{pick(servicesSection.title, locale)}</h2>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/65">{pick(servicesSection.text, locale)}</p>
                <HandHeart className="mt-8 h-10 w-10 text-champagne" strokeWidth={1} aria-hidden />
                <div className="mt-6">
                  <ButtonLink href={servicesSection.ctaHref || "/solicitar-evento"} variant="light">{copy.servicesCta} <ArrowRight className="h-4 w-4" /></ButtonLink>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3">
                {topServices.map((s, index) => (
                  <LocalLink key={s.slug} href={`/servicios/${s.slug}`} className="group relative block overflow-hidden rounded-card border border-ivory/15 shadow-card">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={s.imageUrl || serviceImage(s.slug, index)} alt="" loading="lazy" className="aspect-square w-full photo-warm object-cover transition duration-500 group-hover:scale-[1.03]" />
                    <span className="absolute inset-0 bg-gradient-to-t from-plum-deep/90 via-plum/20 to-transparent" aria-hidden />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <span className="tag bg-champagne text-forest-deep">{tr(ui.common.from, locale)} ${s.priceFrom}</span>
                      <h3 className="mt-2 font-serif text-xl leading-tight">{pick(s.name, locale)}</h3>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-ivory/70">{pick(s.short, locale)}</p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-champagne">{tr(ui.common.view, locale)} <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" /></span>
                    </div>
                  </LocalLink>
                ))}
              </div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("about") && aboutSection && (
        <section className="relative overflow-hidden py-16 sm:py-20">
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div data-reveal className="relative mx-auto w-full max-w-md lg:col-span-5">
                <div className="relative overflow-hidden rounded-card border border-line bg-paper p-3 shadow-card dark:border-ivory/10 dark:bg-night-raised">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={aboutSection.imageUrl || pageImage("about")} alt={es ? "Orquídeas hechas a mano" : "Handmade orchids"} loading="lazy" className="aspect-[4/5] w-full rounded-field photo-warm object-cover" />
                </div>
                <span className="absolute -bottom-5 -right-4 grid h-24 w-24 place-items-center rounded-full border border-mauve/30 bg-ivory text-ink shadow-card dark:bg-night dark:text-ivory">
                  <span className="logo-emblem h-16 w-16" aria-hidden />
                </span>
              </div>
              <div data-reveal className="lg:col-span-7">
                <div className="flex items-center gap-3">
                  <span className="num-editorial">05</span>
                  <span className="h-px w-6 bg-mauve/30" aria-hidden />
                  <span className="eyebrow-plain text-mauve-deep dark:text-champagne">{pick(aboutSection.eyebrow, locale) || copy.aboutEyebrow}</span>
                </div>
                <h2 className="mt-4 max-w-xl font-serif text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.06] text-ink dark:text-ivory">{pick(aboutSection.title, locale)}</h2>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted dark:text-ivory/65">{pick(aboutSection.text, locale)}</p>
                <ul className="mt-6 divide-y divide-line border-y border-line dark:divide-ivory/10 dark:border-ivory/10">
                  {ui.about.values.slice(0, 3).map((value, index) => (
                    <li key={value.title.es} className="flex items-baseline gap-4 py-3">
                      <span className="num-editorial shrink-0">{String(index + 1).padStart(2, "0")}</span>
                      <span>
                        <span className="block font-serif text-lg text-ink dark:text-ivory">{pick(value.title, locale)}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted dark:text-ivory/55">{pick(value.text, locale)}</span>
                      </span>
                    </li>
                  ))}
                </ul>
                <ButtonLink href={aboutSection.ctaHref || "/sobre"} variant="ghost" className="mt-6">{pick(aboutSection.ctaLabel, locale) || tr(ui.nav.about, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
              </div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("testimonials") && testimonialsSection && testimonials && testimonials.items.length > 0 && (
        <section className="bg-paper py-16 sm:py-20 dark:bg-night-soft">
          <Container>
            <SectionHeading index="06" eyebrow={pick(testimonialsSection.eyebrow, locale) || (es ? "Testimonios" : "Reviews")} title={pick(testimonialsSection.title, locale)} text={pick(testimonialsSection.text, locale)} />
            <TestimonialCarousel items={testimonials.items} locale={locale} google={testimonials.google} />
          </Container>
        </section>
      )}

      {isVisible("process") && processSection && processSteps.length > 0 && (
        <section className="border-y border-line bg-paper py-16 sm:py-20 dark:border-ivory/10 dark:bg-night-soft">
          <Container>
            <SectionHeading align="left" index="07" eyebrow={pick(processSection.eyebrow, locale) || (es ? "Nuestro proceso" : "Our process")} title={pick(processSection.title, locale)} />
            <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
              {processSteps.map((step, i) => (
                <li key={`${step.es}-${i}`} className="border-t border-line pt-4 dark:border-ivory/15">
                  <span className="font-serif text-3xl leading-none text-champagne-deep dark:text-champagne">{String(i + 1).padStart(2, "0")}</span>
                  <p className="mt-3 text-sm leading-snug text-ink dark:text-ivory">{es ? step.es : step.en}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      {isVisible("portfolio") && portfolioEnabled && portfolioSection && gallery.length > 0 && (
        <section className="py-16 sm:py-20">
          <Container>
            <SectionHeading
              align="left"
              index="08"
              eyebrow={pick(portfolioSection.eyebrow, locale) || (es ? "Portafolio" : "Portfolio")}
              title={pick(portfolioSection.title, locale)}
              text={pick(portfolioSection.text, locale)}
              action={portfolioSection.ctaHref ? <LocalLink href={portfolioSection.ctaHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-mauve-deep hover:text-forest dark:text-champagne">{pick(portfolioSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined}
            />
            <PortfolioCarousel items={gallery} locale={locale} />
          </Container>
        </section>
      )}

      {isVisible("blog") && blogEnabled && blogSection && blogPosts.length > 0 && (
        <section className="bg-ivory py-16 sm:py-20 dark:bg-night-soft">
          <Container>
            <SectionHeading
              align="left"
              index="09"
              eyebrow={pick(blogSection.eyebrow, locale) || "Blog"}
              title={pick(blogSection.title, locale)}
              text={pick(blogSection.text, locale)}
              action={blogSection.ctaHref ? <LocalLink href={blogSection.ctaHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-mauve-deep hover:text-forest dark:text-champagne">{pick(blogSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined}
            />
            <div className="grid gap-5 md:grid-cols-3">
              {blogPosts.map((post, index) => (
                <LocalLink key={post.id} href={`/blog/${post.slug}`} className="group flex flex-col overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised">
                  <div className="overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={post.coverImage || postFallbackImage(index)} alt="" loading="lazy" className="aspect-[4/3] w-full photo-warm object-cover transition duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mauve-deep dark:text-champagne">{post.category ?? "Blog"}</p>
                    <h3 className="mt-2 font-serif text-xl leading-snug text-ink dark:text-ivory">{post.title}</h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted dark:text-ivory/55">{post.excerpt}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-[11px] font-semibold text-mauve-deep dark:text-champagne">{tr(ui.common.view, locale)} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span>
                  </div>
                </LocalLink>
              ))}
            </div>
          </Container>
        </section>
      )}

      {isVisible("event") && eventSection && (
        <Container className="py-16 sm:py-20">
          <EventInquiry locale={locale} title={pick(eventSection.title, locale)} text={pick(eventSection.text, locale)} />
        </Container>
      )}

      {customSections.map((item) => <GenericSection key={item.sectionKey} section={item} locale={locale} />)}

      {isVisible("cta") && cta && (
        <section className="relative overflow-hidden bg-plum py-16 text-ivory sm:py-20">
          <Orchid className="pointer-events-none absolute -left-16 -top-16 h-80 w-auto text-ivory/[0.07]" />
          <Orchid className="pointer-events-none absolute -bottom-20 right-[6%] h-72 w-auto rotate-12 text-ivory/[0.05]" />
          <Container className="relative text-center">
            <span className="inline-flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-champagne">
              <span className="h-px w-8 bg-champagne/60" aria-hidden /> {es ? "Hablemos" : "Let's talk"} <span className="h-px w-8 bg-champagne/60" aria-hidden />
            </span>
            <h2 className="mx-auto mt-5 max-w-2xl font-serif text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1.05]">{pick(cta.title, locale) || tr(ui.common.requestEvent, locale)}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ivory/65">{pick(cta.text, locale)}</p>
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
