import type { Metadata } from "next";
import { ArrowRight, CalendarCheck, Gift, HandHeart, MapPin, ShieldCheck, Truck } from "lucide-react";
import { occasions, type IconName, type Tone } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdOrganization, jsonLdWebsite } from "@/lib/seo";
import { Artwork, Orchid } from "@/components/artwork";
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
import { adaptText, getStoreOptions } from "@/lib/store-options";
import { pageImage, postFallbackImage, serviceImage } from "@/lib/page-images";
import { cn } from "@/lib/utils";
import { deferredImgProps } from "@/lib/img";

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
  // Pedro (dic 2026): la caja de regalo rosa va siempre primera y luego las fotos de siempre, pasando solas.
  const giftSlide: HeroSlideSetting = { src: "/hero/caja-regalo-hd.webp", altEs: "Caja de regalo rosa con detalles de belleza y una tarjeta", altEn: "Pink gift box with beauty treats and a card", position: "28% center" };
  const heroSlides: HeroSlide[] = [giftSlide, ...(configuredSlides.length ? configuredSlides : heroImageSlide).filter((slide) => slide.src !== giftSlide.src)].map((slide) => ({
    src: String(slide.src),
    alt: (es ? slide.altEs : slide.altEn) || (es ? "Detalle artesanal de Yahi@rte" : "Handmade detail by Yahi@rte"),
    position: slide.position
  }));
  // Franja de garantías: {{pago-corto}} y las líneas [online]/[pickup] siguen lo activado en el panel.
  const storeOptions = await getStoreOptions();
  const trustItems = asArray<TrustItem>(trust?.settings.items)
    .map((item) => ({ ...item, textEs: adaptText(item.textEs ?? "", storeOptions, "es"), textEn: adaptText(item.textEn ?? "", storeOptions, "en") }))
    .filter((item) => (es ? item.textEs : item.textEn).trim());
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
      href: "/regalos/cumpleanos",
      imageUrl: "/hero/pastel.jpg"
    },
    {
      titleEs: "Bodas y parejas",
      titleEn: "Weddings & couples",
      textEs: "Ramos, regalos y decoración para decir sí.",
      textEn: "Bouquets, gifts and decor for the big yes.",
      href: "/regalos/aniversario",
      imageUrl: "/hero/mesa.jpg"
    },
    {
      titleEs: "Bebés y baby showers",
      titleEn: "Babies & showers",
      textEs: "Detalles suaves para dar la bienvenida.",
      textEn: "Soft details to welcome the new arrival.",
      href: "/regalos/bautizo",
      imageUrl: "/hero/globos.jpg"
    }
  ];
  const occasionFallbacks = ["/hero/pastel.jpg", "/hero/mesa.jpg", "/hero/flores.jpg", "/hero/regalos.jpg", "/hero/globos.jpg", pageImage("combos")];
  const occasionTiles = occasions
    .map((o, index) => {
      const withImage = products.find((p) => p.occasions.includes(o.slug) && (p.imageUrl || p.images?.[0]?.url));
      return { ...o, image: withImage?.imageUrl || withImage?.images?.[0]?.url || occasionFallbacks[index % occasionFallbacks.length], real: Boolean(withImage) };
    })
    .sort((a, b) => Number(b.real) - Number(a.real))
    .slice(0, 6);
  const processSteps = asArray<ProcessStep>(processSection?.settings.steps);
  const stripHeroLocation = (text: string) => text.replace(/\s+(?:en|in)\s+[^,|]+$/i, "").trim();
  const heroBadge = stripHeroLocation(valueOr(settingString(hero?.settings ?? {}, es ? "badgeEs" : "badgeEn"), es ? "Hecho a mano" : "Handmade"));
  const heroSecondaryLabel = valueOr(settingString(hero?.settings ?? {}, es ? "secondaryCtaLabelEs" : "secondaryCtaLabelEn"), tr(ui.common.requestEvent, locale));
  const heroSecondaryHref = valueOr(settingString(hero?.settings ?? {}, "secondaryCtaHref"), "/solicitar-evento");

  const copy = es
    ? { categories: "Compra por categoría", categoriesEyebrow: "Categorías", viewMore: "Ver más", personalEyebrow: "Toque personal", servicesEyebrow: "Decoración y eventos", servicesCta: "Solicitar una propuesta", aboutEyebrow: "Sobre nosotros", abroadEyebrow: "Desde el exterior", abroadTitle: "¿Vives fuera de Cuba?", abroadText: "Pagas desde donde estés y lo entregamos a tu familia el día que elijas.", abroadCta: "Elegir un regalo" }
    : { categories: "Shop by category", categoriesEyebrow: "Categories", viewMore: "View more", personalEyebrow: "Personal touch", servicesEyebrow: "Decor and events", servicesCta: "Request a proposal", aboutEyebrow: "About us", abroadEyebrow: "From abroad", abroadTitle: "Living outside Cuba?", abroadText: "Pay from wherever you are and we deliver to your family on the day you choose.", abroadCta: "Choose a gift" };

  return (
    <>
      <JsonLd data={[jsonLdOrganization(), jsonLdWebsite()]} />

      {isVisible("hero") && hero && (
        <>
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
        </>
      )}

      {isVisible("trust") && trustItems.length > 0 && (
        <section className="bg-champagne-soft dark:bg-night-soft">
          <Container>
            <div className="grid grid-cols-2 gap-y-1 py-3 sm:grid-cols-4 sm:py-4">
              {trustItems.map((item, index) => {
                const icons = [HandHeart, Truck, ShieldCheck, CalendarCheck];
                const ItemIcon = icons[index % icons.length];
                return (
                  <div key={`${item.textEs}-${index}`} className="flex items-center gap-3 px-2 py-3 sm:justify-center sm:px-4">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-paper text-gold shadow-card dark:bg-night-raised dark:text-champagne">
                      <ItemIcon className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden />
                    </span>
                    <span className="text-[12.5px] font-medium leading-snug text-ink/80 dark:text-ivory/75">{es ? item.textEs : item.textEn}</span>
                  </div>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {isVisible("cards") && homeCards.length > 0 && (
        <section className="cv-auto py-16 sm:py-20">
          <Container>
            <SectionHeading align="left" eyebrow={copy.categoriesEyebrow} title={copy.categories} />
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {categoryCards.map((card, index) => (
                <LocalLink key={`${card.href}-${index}`} href={card.href || "/catalogo"} className={cn("group flex flex-col overflow-hidden rounded-card border border-line bg-paper shadow-card transition duration-300 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised", index === 0 && "col-span-2 lg:col-span-1")}>
                  <div className="relative overflow-hidden">
                    {card.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img {...deferredImgProps(card.imageUrl, "(min-width: 1024px) 40vw, 100vw")} alt={es ? card.titleEs : card.titleEn} loading="lazy" className={cn("w-full photo-warm object-cover transition duration-500 group-hover:scale-[1.03]", index === 0 ? "aspect-[16/10] lg:aspect-square" : "aspect-square")} />
                    ) : (
                      <Artwork icon={(card.icon as IconName) || "gift"} tone={(card.tone as Tone) || (index === 0 ? "champagne" : "ink")} className={cn("w-full transition duration-500 group-hover:scale-[1.03]", index === 0 ? "aspect-[16/10] lg:aspect-square" : "aspect-square")} />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col gap-2 p-4 sm:p-5">
                    <h2 className="font-serif text-xl leading-tight text-ink dark:text-ivory">{es ? card.titleEs : card.titleEn}</h2>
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
                <p className="mt-0.5 text-xs text-muted dark:text-ivory/60">{adaptText(pick(zone.text, locale), storeOptions, locale)}</p>
              </div>
            </div>
            <ButtonLink href={zone.ctaHref || "/catalogo"} variant="ghost">{pick(zone.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-3.5 w-3.5" /></ButtonLink>
          </div>
        </Container>
      )}

      {isVisible("occasions") && occasionsSection && (
        <section className="cv-auto py-14 sm:py-16">
          <Container>
            <SectionHeading eyebrow={pick(occasionsSection.eyebrow, locale) || (es ? "Por ocasión" : "By occasion")} title={pick(occasionsSection.title, locale)} text={pick(occasionsSection.text, locale)} />
            <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:grid-cols-6">
              {occasionTiles.map((o) => (
                <li key={o.slug} className="w-[38%] shrink-0 snap-start sm:w-auto">
                  <LocalLink href={`/regalos/${o.slug}`} className="group block text-center">
                    <span className="block overflow-hidden rounded-t-full border border-line bg-champagne-soft p-1.5 transition duration-300 group-hover:border-gold/50 group-hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img {...deferredImgProps(o.image, "(min-width: 1024px) 16vw, 45vw")} alt="" loading="lazy" className="aspect-[3/4] w-full rounded-t-full photo-warm object-cover transition duration-500 group-hover:scale-[1.03]" />
                    </span>
                    <span className="mt-3 block font-serif text-lg leading-tight text-ink transition group-hover:text-gold dark:text-ivory">{pick(o.name, locale)}</span>
                  </LocalLink>
                </li>
              ))}
            </ul>
            <div className="mt-6 text-center">
              <ButtonLink href="/catalogo" variant="outline">{tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
            </div>
          </Container>
        </section>
      )}

      {isVisible("featured") && featuredSection && featured.length > 0 && (
        <section className="cv-auto border-y border-line bg-paper py-16 sm:py-20 dark:border-ivory/10 dark:bg-night-soft">
          <Container>
            <SectionHeading
              align="left"
              eyebrow={pick(featuredSection.eyebrow, locale) || (es ? "Tienda" : "Shop")}
              title={pick(featuredSection.title, locale)}
              text={pick(featuredSection.text, locale)}
              action={featuredSection.ctaHref ? <LocalLink href={featuredSection.ctaHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-mauve-deep hover:text-forest dark:text-champagne">{pick(featuredSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined}
            />
            <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
              {featured.map((p) => <ProductCard key={p.id} product={p} locale={locale} />)}
            </div>
          </Container>
        </section>
      )}

      {isVisible("combos") && combosEnabled && combosSection && topCombos.length > 0 && (
        <section className="cv-auto bg-ivory py-16 sm:py-20 dark:bg-night-raised">
          <Container>
            <SectionHeading
              align="left"
              eyebrow={pick(combosSection.eyebrow, locale) || (es ? "Combos" : "Gift sets")}
              title={pick(combosSection.title, locale)}
              text={pick(combosSection.text, locale)}
              action={combosSection.ctaHref ? <LocalLink href={combosSection.ctaHref} className="inline-flex items-center gap-1.5 text-sm font-semibold text-mauve-deep hover:text-forest dark:text-champagne">{pick(combosSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined}
            />
            <div className="grid gap-4 md:grid-cols-3">{topCombos.map((c) => <ComboCard key={c.id} combo={c} locale={locale} />)}</div>
          </Container>
        </section>
      )}

      {combosEnabled && (
        <section className="cv-auto relative overflow-hidden bg-champagne-soft py-16 sm:py-20 dark:bg-night-soft">
          <Orchid className="pointer-events-none absolute -right-10 -top-10 h-80 w-auto text-plum/[0.07] dark:text-champagne/10" strokeWidth={1} />
          <Container className="relative">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="relative lg:col-span-5">
                <div className="overflow-hidden rounded-[2rem] rounded-tl-[9rem] shadow-lift">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...deferredImgProps("/hero/regalos.jpg", "(min-width: 1024px) 40vw, 100vw")} alt={es ? "Caja de regalo armada a mano con lazo" : "Hand-packed gift box with a ribbon"} loading="lazy" className="aspect-[4/5] w-full object-cover sm:aspect-[5/4] lg:aspect-[4/5]" />
                </div>
              </div>
              <div className="lg:col-span-7">
                <h2 className="font-serif text-[clamp(2rem,3.6vw,3rem)] leading-[1.05] text-ink dark:text-ivory">
                  {es ? "Arma tu caja" : "Build your box"}
                  <span className="mt-1 block font-script text-[1.15em] font-normal text-plum dark:text-champagne">{es ? "a su gusto" : "just for them"}</span>
                </h2>
                <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted dark:text-ivory/65">
                  {es
                    ? "Tú eliges cada detalle y nosotros lo envolvemos, le ponemos el lazo y lo llevamos el día que digas."
                    : "You pick every detail; we wrap it, tie the ribbon and deliver it on the day you choose."}
                </p>
                <ol className="mt-8 grid gap-4 sm:grid-cols-3">
                  {(es
                    ? [
                        { icon: Gift, title: "Elige la caja", text: "Tamaño y estilo para la ocasión." },
                        { icon: HandHeart, title: "Llénala", text: "Flores, dulces, peluches y más." },
                        { icon: CalendarCheck, title: "Pon tu mensaje", text: "Tarjeta escrita y fecha de entrega." }
                      ]
                    : [
                        { icon: Gift, title: "Pick the box", text: "Size and style for the occasion." },
                        { icon: HandHeart, title: "Fill it", text: "Flowers, sweets, plush toys and more." },
                        { icon: CalendarCheck, title: "Add your note", text: "Handwritten card and delivery date." }
                      ]
                  ).map(({ icon: StepIcon, title, text }, stepIndex) => (
                    <li key={title} className="relative rounded-card bg-paper p-5 shadow-card dark:bg-night-raised">
                      <span className="absolute right-4 top-3 font-serif text-3xl leading-none text-plum/15 dark:text-champagne/20" aria-hidden>{stepIndex + 1}</span>
                      <span className="grid h-11 w-11 place-items-center rounded-full bg-champagne-soft text-plum dark:bg-night dark:text-champagne">
                        <StepIcon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
                      </span>
                      <h3 className="mt-4 font-serif text-lg leading-tight text-ink dark:text-ivory">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted dark:text-ivory/60">{text}</p>
                    </li>
                  ))}
                </ol>
                <div className="mt-8">
                  <ButtonLink href="/arma-tu-regalo">{es ? "Empezar mi caja" : "Start my box"} <ArrowRight className="h-4 w-4" /></ButtonLink>
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("giftfinder") && giftfinder && (
        <section className="cv-auto py-16 sm:py-20">
          <Container>
            <div className="grid gap-5 lg:grid-cols-2">
              <div className="relative overflow-hidden rounded-card bg-champagne-soft dark:bg-night-raised">
                <div className="grid h-full sm:grid-cols-2">
                  <div className="flex flex-col justify-center p-7 sm:p-9">
                    <span className="eyebrow text-gold dark:text-champagne">{copy.personalEyebrow}</span>
                    <h2 className="mt-3 font-serif text-[clamp(1.7rem,2.6vw,2.3rem)] leading-[1.08] text-ink dark:text-ivory">{pick(giftfinder.title, locale)}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted dark:text-ivory/65">{pick(giftfinder.text, locale)}</p>
                    <div className="mt-6"><ButtonLink href={giftfinder.ctaHref || "/regalo-ideal"}>{pick(giftfinder.ctaLabel, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink></div>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...deferredImgProps(pageImage("combos"), "(min-width: 1024px) 40vw, 100vw")} alt={es ? "Caja de regalo armada a mano" : "Hand-packed gift box"} loading="lazy" className="h-56 w-full photo-warm object-cover sm:h-full" />
                </div>
              </div>
              <div className="relative overflow-hidden rounded-card bg-primary text-ivory">
                <div className="grid h-full sm:grid-cols-2">
                  <div className="flex flex-col justify-center p-7 sm:p-9">
                    <span className="eyebrow text-ivory">{copy.abroadEyebrow}</span>
                    <h2 className="mt-3 font-serif text-[clamp(1.7rem,2.6vw,2.3rem)] leading-[1.08]">{copy.abroadTitle}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-ivory">{copy.abroadText}</p>
                    <div className="mt-6"><ButtonLink href="/catalogo" variant="light">{copy.abroadCta} <ArrowRight className="h-4 w-4" /></ButtonLink></div>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...deferredImgProps("/hero/flores.jpg", "(min-width: 1024px) 40vw, 100vw")} alt={es ? "Ramo de flores listo para entregar" : "Bouquet ready for delivery"} loading="lazy" className="h-56 w-full photo-warm object-cover sm:h-full" />
                </div>
              </div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("services") && servicesEnabled && servicesSection && topServices.length > 0 && (
        <section className="cv-auto relative overflow-hidden bg-plum py-16 text-ivory sm:py-20">
          <Orchid className="pointer-events-none absolute -bottom-16 -left-10 h-72 w-auto text-ivory/[0.06]" />
          <Container className="relative">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
              <div className="lg:col-span-4">
                <div className="flex items-center gap-3">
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
                    <img {...deferredImgProps(s.imageUrl || serviceImage(s.slug, index), "(min-width: 1024px) 25vw, 50vw")} alt="" loading="lazy" className="aspect-square w-full photo-warm object-cover transition duration-500 group-hover:scale-[1.03]" />
                    <span className="absolute inset-0 bg-gradient-to-t from-plum-deep/90 via-plum/20 to-transparent" aria-hidden />
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <span className="tag bg-champagne text-forest-deep">{s.priceFrom > 0 ? `${tr(ui.common.from, locale)} $${s.priceFrom}` : (locale === "es" ? "A consultar" : "On request")}</span>
                      <h3 className="mt-2 font-serif text-xl leading-tight">{pick(s.name, locale)}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ivory/70">{pick(s.short, locale)}</p>
                      <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-champagne">{tr(ui.common.view, locale)} <ArrowRight className="h-3 w-3 transition group-hover:translate-x-0.5" /></span>
                    </div>
                  </LocalLink>
                ))}
              </div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("about") && aboutSection && (
        <section className="cv-auto relative overflow-hidden py-16 sm:py-20">
          <Container>
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              <div data-reveal className="relative mx-auto w-full max-w-md lg:col-span-5">
                <div className="relative overflow-hidden rounded-card border border-line bg-paper p-3 shadow-card dark:border-ivory/10 dark:bg-night-raised">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img {...deferredImgProps(aboutSection.imageUrl || pageImage("about"), "(min-width: 1024px) 40vw, 100vw")} alt={es ? "Orquídeas hechas a mano" : "Handmade orchids"} loading="lazy" className="aspect-[4/5] w-full rounded-field photo-warm object-cover" />
                </div>
              </div>
              <div data-reveal className="lg:col-span-7">
                <div className="flex items-center gap-3">
                  <span className="h-px w-6 bg-gold/40" aria-hidden />
                  <span className="eyebrow-plain text-mauve-deep dark:text-champagne">{pick(aboutSection.eyebrow, locale) || copy.aboutEyebrow}</span>
                </div>
                <h2 className="mt-4 max-w-xl font-serif text-[clamp(1.9rem,3.4vw,2.8rem)] leading-[1.06] text-ink dark:text-ivory">{pick(aboutSection.title, locale)}</h2>
                <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-muted dark:text-ivory/65">{pick(aboutSection.text, locale)}</p>
                <ul className="mt-6 divide-y divide-line border-y border-line dark:divide-ivory/10 dark:border-ivory/10">
                  {ui.about.values.slice(0, 3).map((value) => (
                    <li key={value.title.es} className="flex items-baseline gap-4 py-3">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-gold dark:bg-champagne" aria-hidden />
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
        <section className="cv-auto bg-paper py-16 sm:py-20 dark:bg-night-soft">
          <Container>
            <SectionHeading eyebrow={pick(testimonialsSection.eyebrow, locale) || (es ? "Testimonios" : "Reviews")} title={pick(testimonialsSection.title, locale)} text={pick(testimonialsSection.text, locale)} />
            <TestimonialCarousel items={testimonials.items} locale={locale} google={testimonials.google} />
          </Container>
        </section>
      )}

      {isVisible("process") && processSection && processSteps.length > 0 && (
        <section className="cv-auto border-y border-line bg-paper py-16 sm:py-20 dark:border-ivory/10 dark:bg-night-soft">
          <Container>
            <SectionHeading align="left" eyebrow={pick(processSection.eyebrow, locale) || (es ? "Nuestro proceso" : "Our process")} title={pick(processSection.title, locale)} />
            <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
              {processSteps.map((step, i) => (
                <li key={`${step.es}-${i}`} className="border-t border-line pt-4 dark:border-ivory/15">
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-gold/40 font-serif text-base text-gold dark:border-champagne/40 dark:text-champagne">{i + 1}</span>
                  <p className="mt-3 text-sm leading-snug text-ink dark:text-ivory">{es ? step.es : step.en}</p>
                </li>
              ))}
            </ol>
          </Container>
        </section>
      )}

      {isVisible("portfolio") && portfolioEnabled && portfolioSection && gallery.length > 0 && (
        <section className="cv-auto py-16 sm:py-20">
          <Container>
            <SectionHeading
              align="left"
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
        <section className="cv-auto bg-ivory py-16 sm:py-20 dark:bg-night-soft">
          <Container>
            <SectionHeading
              align="left"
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
                    <img {...deferredImgProps(post.coverImage || postFallbackImage(index), "(min-width: 1024px) 33vw, 100vw")} alt="" loading="lazy" className="aspect-[4/3] w-full photo-warm object-cover transition duration-500 group-hover:scale-[1.03]" />
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mauve-deep dark:text-champagne">{post.category ?? "Blog"}</p>
                    <h3 className="mt-2 font-serif text-xl leading-snug text-ink dark:text-ivory">{post.title}</h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted dark:text-ivory/55">{post.excerpt}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-4 text-xs font-semibold text-mauve-deep dark:text-champagne">{tr(ui.common.view, locale)} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" /></span>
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
        <section className="cv-auto relative overflow-hidden bg-plum py-16 text-ivory sm:py-20">
          <Orchid className="pointer-events-none absolute -left-16 -top-16 h-80 w-auto text-ivory/[0.07]" />
          <Orchid className="pointer-events-none absolute -bottom-20 right-[6%] h-72 w-auto rotate-12 text-ivory/[0.05]" />
          <Container className="relative text-center">
            <span className="inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.24em] text-champagne">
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
