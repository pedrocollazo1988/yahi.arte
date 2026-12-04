import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, CalendarHeart, Check, Gift, HeartHandshake, MapPin, Sparkles, Star, Truck } from "lucide-react";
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
import { getSiteSections, getStoreCombos, getStorePortfolio, getStorePosts, getStoreServices, getHomeTestimonials, isPageEnabled, type SiteSection } from "@/lib/content-store";
import { getStoreProducts } from "@/lib/store";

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
type TrustItem = { textEs?: string; textEn?: string };
type HomeCard = { titleEs?: string; titleEn?: string; textEs?: string; textEn?: string; href?: string; icon?: string; tone?: string };
type ProcessStep = { es?: string; en?: string };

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

  const heroStats = asArray<HeroStat>(hero?.settings.stats);
  const trustItems = asArray<TrustItem>(trust?.settings.items);
  const homeCards = asArray<HomeCard>(cards?.settings.cards);
  const processSteps = asArray<ProcessStep>(processSection?.settings.steps);
  const heroBadge = valueOr(settingString(hero?.settings ?? {}, es ? "badgeEs" : "badgeEn"), es ? "Hecho a mano en Cuba" : "Handmade in Cuba");
  const heroSecondaryLabel = valueOr(settingString(hero?.settings ?? {}, es ? "secondaryCtaLabelEs" : "secondaryCtaLabelEn"), tr(ui.common.requestEvent, locale));
  const heroSecondaryHref = valueOr(settingString(hero?.settings ?? {}, "secondaryCtaHref"), "/solicitar-evento");

  return (
    <>
      <JsonLd data={[jsonLdOrganization(), jsonLdWebsite()]} />

      {isVisible("hero") && hero && (
        <section className="relative overflow-hidden bg-ivory dark:bg-[#0d0d0d]">
          <div className="pointer-events-none absolute -right-24 top-0 hidden h-full w-[46%] bg-gradient-to-l from-copper/10 to-transparent lg:block" />
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-copper/20 blur-3xl dark:bg-copper/25" />
          <div className="pointer-events-none absolute right-0 top-1/3 h-64 w-64 rounded-full bg-copper/20 blur-3xl dark:bg-copper/20" />
          <div className="pointer-events-none absolute bottom-0 left-1/3 h-56 w-56 rounded-full bg-copper-deep/15 blur-3xl dark:bg-copper-deep/20" />
          <Image src="/logo.png" alt="" width={1000} height={1027} className="pointer-events-none absolute -left-16 bottom-0 hidden h-[115%] w-auto opacity-[0.05] lg:block dark:opacity-[0.05] dark:invert" />
          <Container className="relative grid items-center gap-12 py-14 lg:grid-cols-2 lg:py-24">
            <div className="animate-fade-up">
              <span className="inline-flex items-center gap-2 rounded-full border border-copper/30 bg-copper/8 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-copper dark:border-white/15 dark:bg-white/5 dark:text-copper">
                <Sparkles className="h-3.5 w-3.5" /> {pick(hero.eyebrow, locale) || tr(ui.home.heroEyebrow, locale)}
              </span>
              <h1 className="mt-5 font-serif text-4xl leading-[1.05] text-ink sm:text-6xl dark:text-white">
                {pick(hero.title, locale) || tr(ui.home.heroTitle, locale)}
              </h1>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted dark:text-white/60">{pick(hero.text, locale) || tr(ui.home.heroText, locale)}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={hero.ctaHref || "/catalogo"} className="px-7 py-3.5">{pick(hero.ctaLabel, locale) || tr(ui.common.buyGift, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
                <ButtonLink href={heroSecondaryHref} variant="outline" className="px-7 py-3.5">{heroSecondaryLabel}</ButtonLink>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                {heroStats.map((stat, index) => (
                  <div key={`${stat.value}-${index}`}>
                    <p className="flex items-center gap-1 font-serif text-2xl text-copper">{valueOr(stat.value, "—")} {index === 1 && <Stars rating={5} />}</p>
                    <p className="text-[11px] uppercase tracking-wide text-muted dark:text-white/50">{es ? stat.labelEs : stat.labelEn}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
              {hero.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={hero.imageUrl} alt="" className="aspect-[4/5] w-full rounded-3xl object-cover shadow-[0_20px_50px_-20px_rgba(169,80,47,.45)]" />
              ) : (
                <Artwork icon="flower" tone="rose" className="aspect-[4/5] rounded-3xl shadow-[0_20px_50px_-20px_rgba(169,80,47,.45)]" />
              )}
              <div className="mt-10 space-y-3 sm:space-y-4">
                <Artwork icon="gift" tone="champagne" className="aspect-square rounded-3xl shadow-[0_20px_50px_-20px_rgba(169,80,47,.30)]" />
                <Artwork icon="cake" tone="sage" className="aspect-square rounded-3xl shadow-[0_20px_50px_-20px_rgba(169,80,47,.25)]" />
              </div>
              <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-white px-4 py-2 text-xs font-medium text-ink shadow-soft dark:bg-[#1a1a1a] dark:text-white">
                <HeartHandshake className="h-4 w-4 text-copper" /> {heroBadge}
              </div>
            </div>
          </Container>
        </section>
      )}

      {isVisible("trust") && trustItems.length > 0 && (
        <div className="border-y border-ink/8 bg-white dark:border-white/10 dark:bg-[#121212]">
          <Container className="grid grid-cols-2 gap-4 py-5 text-xs text-ink/70 sm:grid-cols-4 dark:text-white/60">
            {trustItems.map((item, index) => {
              const icons = [Gift, Truck, Check, CalendarHeart];
              const ItemIcon = icons[index % icons.length];
              return <div key={`${item.textEs}-${index}`} className="flex items-center justify-center gap-2"><ItemIcon className="h-4 w-4 text-copper" />{es ? item.textEs : item.textEn}</div>;
            })}
          </Container>
        </div>
      )}

      {isVisible("cards") && homeCards.length > 0 && (
        <Container className="py-16">
          <div className="grid gap-4 md:grid-cols-2">
            {homeCards.map((card, index) => (
              <LocalLink key={`${card.href}-${index}`} href={card.href || "/catalogo"} className="group relative overflow-hidden rounded-3xl">
                <Artwork icon={(card.icon as IconName) || "gift"} tone={(card.tone as Tone) || (index === 0 ? "champagne" : "ink")} className="aspect-[16/9] w-full" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                <div className="absolute bottom-0 left-0 p-6 text-white sm:p-8">
                  <h2 className="font-serif text-2xl sm:text-3xl">{es ? card.titleEs : card.titleEn}</h2>
                  <p className="mt-1 max-w-xs text-sm text-white/80">{es ? card.textEs : card.textEn}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-copper-glow">{tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                </div>
              </LocalLink>
            ))}
          </div>
        </Container>
      )}

      {isVisible("zone") && zone && (
        <Container className="pb-4">
          <div className="flex flex-col items-start justify-between gap-4 rounded-3xl border border-copper/25 bg-white/60 p-6 sm:flex-row sm:items-center dark:bg-white/5">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-copper" />
              <div>
                <p className="font-serif text-lg text-ink dark:text-white">{pick(zone.title, locale)}</p>
                <p className="text-sm text-muted dark:text-white/60">{pick(zone.text, locale)}</p>
              </div>
            </div>
            <ButtonLink href={zone.ctaHref || "/catalogo"} variant="outline">{pick(zone.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
          </div>
        </Container>
      )}

      {isVisible("occasions") && occasionsSection && (
        <Container className="py-16">
          <SectionHeading eyebrow={pick(occasionsSection.eyebrow, locale) || (es ? "Por ocasión" : "By occasion")} title={pick(occasionsSection.title, locale)} text={pick(occasionsSection.text, locale)} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {occasions.map((o) => (
              <LocalLink key={o.slug} href={`/catalogo?ocasion=${o.slug}`} className="group flex flex-col items-center gap-2 rounded-2xl border border-ink/8 bg-white p-5 text-center transition hover:-translate-y-1 hover:border-copper/40 hover:shadow-card dark:border-white/10 dark:bg-[#171717]">
                <span className="grid h-12 w-12 place-items-center rounded-full bg-ivory text-copper transition group-hover:bg-copper-solid group-hover:text-white dark:bg-white/5"><Icon name={o.icon} className="h-5 w-5" /></span>
                <span className="text-sm font-medium text-ink dark:text-white">{pick(o.name, locale)}</span>
              </LocalLink>
            ))}
            <LocalLink href="/catalogo" className="group flex flex-col items-center gap-2 rounded-2xl border border-copper/40 bg-copper/10 p-5 text-center transition hover:-translate-y-1 dark:bg-copper/5">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-copper-solid text-white"><ArrowRight className="h-5 w-5" /></span>
              <span className="text-sm font-medium text-copper">{tr(ui.common.viewAll, locale)}</span>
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
        <section className="bg-white py-16 dark:bg-[#111111]">
          <Container>
            <SectionHeading eyebrow={pick(combosSection.eyebrow, locale) || (es ? "Combos" : "Gift sets")} title={pick(combosSection.title, locale)} text={pick(combosSection.text, locale)} action={combosSection.ctaHref ? <LocalLink href={combosSection.ctaHref} className="inline-flex items-center gap-1 text-sm font-medium text-copper">{pick(combosSection.ctaLabel, locale) || tr(ui.common.viewAll, locale)} <ArrowRight className="h-4 w-4" /></LocalLink> : undefined} />
            <div className="grid gap-4 md:grid-cols-3">{topCombos.map((c) => <ComboCard key={c.id} combo={c} locale={locale} />)}</div>
          </Container>
        </section>
      )}

      {isVisible("services") && servicesEnabled && servicesSection && topServices.length > 0 && (
        <Container className="py-16">
          <SectionHeading eyebrow={pick(servicesSection.eyebrow, locale) || (es ? "Eventos" : "Events")} title={pick(servicesSection.title, locale)} text={pick(servicesSection.text, locale)} />
          <div className="grid gap-4 md:grid-cols-3">
            {topServices.map((s) => (
              <LocalLink key={s.slug} href={`/servicios/${s.slug}`} className="group overflow-hidden rounded-2xl border border-ink/8 bg-white transition hover:-translate-y-1 hover:shadow-soft dark:border-white/10 dark:bg-[#171717]">
                <Artwork icon={s.icon} tone={s.tone} className="aspect-[16/10] w-full" />
                <div className="p-5">
                  <h3 className="font-serif text-xl text-ink dark:text-white">{pick(s.name, locale)}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-muted dark:text-white/55">{pick(s.short, locale)}</p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-copper">{tr(ui.common.from, locale)} ${s.priceFrom} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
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
              <LocalLink key={item.id} href="/portafolio" className="group relative overflow-hidden rounded-2xl">
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.imageUrl} alt={pick(item.title, locale)} className="aspect-square w-full object-cover transition duration-500 group-hover:scale-105" />
                ) : (
                  <Artwork icon={item.icon} tone={item.tone} label={pick(item.title, locale)} className="aspect-square w-full transition duration-500 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent opacity-80" />
                <p className="absolute bottom-3 left-3 font-serif text-sm text-white">{pick(item.title, locale)}</p>
              </LocalLink>
            ))}
          </div>
        </Container>
      )}

      {isVisible("giftfinder") && giftfinder && (
        <Container className="pb-16">
          <div className="relative overflow-hidden rounded-3xl bg-ink p-8 text-white sm:p-12">
            <Orchid className="pointer-events-none absolute -right-10 -top-10 h-64 w-auto text-white/10" />
            <div className="relative grid items-center gap-6 md:grid-cols-[1.5fr_1fr]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-copper-glow">{pick(giftfinder.eyebrow, locale)}</p>
                <h2 className="mt-3 font-serif text-3xl sm:text-4xl">{pick(giftfinder.title, locale)}</h2>
                <p className="mt-2 max-w-lg text-sm text-white/70">{pick(giftfinder.text, locale)}</p>
              </div>
              <div className="md:text-right"><ButtonLink href={giftfinder.ctaHref || "/regalo-ideal"} className="text-white">{pick(giftfinder.ctaLabel, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink></div>
            </div>
          </div>
        </Container>
      )}

      {isVisible("process") && processSection && processSteps.length > 0 && (
        <Container className="pb-16">
          <SectionHeading eyebrow={pick(processSection.eyebrow, locale) || (es ? "Nuestro proceso" : "Our process")} title={pick(processSection.title, locale)} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {processSteps.map((step, i) => (
              <div key={`${step.es}-${i}`} className="rounded-2xl border border-ink/8 bg-white p-5 dark:border-white/10 dark:bg-[#171717]">
                <span className="font-script text-3xl text-copper">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-2 text-sm font-medium text-ink dark:text-white">{locale === "es" ? step.es : step.en}</p>
              </div>
            ))}
          </div>
        </Container>
      )}

      {isVisible("testimonials") && testimonialsSection && testimonials && testimonials.items.length > 0 && (
        <section className="bg-white py-16 dark:bg-[#111111]">
          <Container>
            <SectionHeading eyebrow={pick(testimonialsSection.eyebrow, locale) || (es ? "Testimonios" : "Reviews")} title={pick(testimonialsSection.title, locale)} text={pick(testimonialsSection.text, locale)} />
            {testimonials.google?.rating ? (
              <div className="mb-6 flex flex-wrap items-center justify-center gap-3 text-sm text-muted dark:text-white/60">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 dark:border-white/10 dark:bg-white/5">
                  <Star className="h-4 w-4 fill-[#4285F4] text-[#4285F4]" /> {testimonials.google.rating.toFixed(1)}
                  {testimonials.google.total ? <span className="text-xs">({testimonials.google.total} {es ? "reseñas" : "reviews"})</span> : null}
                </span>
                {testimonials.google.mapsUrl && <a href={testimonials.google.mapsUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-copper hover:underline">{es ? "Ver en Google" : "View on Google"}</a>}
              </div>
            ) : null}
            <div className="grid gap-4 md:grid-cols-3">
              {testimonials.items.map((t) => (
                <figure key={t.id} className="rounded-2xl border border-ink/8 bg-ivory p-6 dark:border-white/10 dark:bg-white/5">
                  <Stars rating={t.rating} />
                  <blockquote className="mt-3 text-sm leading-relaxed text-ink/80 dark:text-white/70">“{pick(t.quote, locale)}”</blockquote>
                  <figcaption className="mt-4 flex items-center gap-2 text-xs text-muted dark:text-white/50">
                    {t.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.avatarUrl} alt="" className="h-7 w-7 rounded-full object-cover" />
                    ) : null}
                    <span><span className="font-semibold text-ink dark:text-white">{t.name}</span>{t.source === "google" ? ` · Google${t.relativeTime ? ` · ${t.relativeTime}` : ""}` : ` · ${pick(t.event, locale)}`}</span>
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
              <LocalLink key={post.id} href={`/blog/${post.slug}`} className="group overflow-hidden rounded-2xl border border-ink/8 bg-white transition hover:-translate-y-1 hover:shadow-soft dark:border-white/10 dark:bg-[#171717]">
                {post.coverImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={post.coverImage} alt="" className="aspect-[16/10] w-full object-cover" />
                ) : (
                  <Artwork icon="card" tone="blush" className="aspect-[16/10] w-full" />
                )}
                <div className="p-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-copper">{post.category ?? "Blog"}</p>
                  <h3 className="mt-1 font-serif text-xl text-ink dark:text-white">{post.title}</h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted dark:text-white/55">{post.excerpt}</p>
                </div>
              </LocalLink>
            ))}
          </div>
        </Container>
      )}

      {customSections.map((item) => <GenericSection key={item.sectionKey} section={item} locale={locale} />)}

      {isVisible("cta") && cta && (
        <Container className="py-16 text-center">
          <OrchidDivider />
          <h2 className="mt-6 font-serif text-3xl text-ink dark:text-white">{pick(cta.title, locale) || tr(ui.common.requestEvent, locale)}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted dark:text-white/60">{pick(cta.text, locale)}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href={cta.ctaHref || "/solicitar-evento"}>{pick(cta.ctaLabel, locale) || tr(ui.common.requestEvent, locale)} <ArrowRight className="h-4 w-4" /></ButtonLink>
            {settingString(cta.settings, "secondaryCtaHref") && <ButtonLink href={settingString(cta.settings, "secondaryCtaHref")} variant="outline">{valueOr(settingString(cta.settings, es ? "secondaryCtaLabelEs" : "secondaryCtaLabelEn"), tr(ui.nav.contact, locale))}</ButtonLink>}
          </div>
        </Container>
      )}
    </>
  );
}
