import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb } from "@/lib/seo";
import { ButtonLink, Container } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";
import { getSiteSections, getStorePosts, isPageEnabled } from "@/lib/content-store";
import { pageImage, postFallbackImage } from "@/lib/page-images";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Blog de regalos y eventos" : "Gifts and events blog",
    description: loc === "es" ? "Ideas para regalar, guías de decoración y novedades de Yahi@rte." : "Gift ideas, decor guides and news from Yahi@rte.",
    locale: loc,
    path: `/${loc}/blog`
  });
}

const formatDate = (date: Date | null, locale: Locale) =>
  date ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en-US", { day: "numeric", month: "long", year: "numeric" }).format(date) : "";

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("blog"))) notFound();
  const [sections, posts] = await Promise.all([getSiteSections("blog"), getStorePosts(undefined, locale)]);
  const hero = sections.find((section) => section.sectionKey === "hero");
  const list = sections.find((section) => section.sectionKey === "list");
  const cta = sections.find((section) => section.sectionKey === "cta");
  const [featured, ...rest] = posts;

  return (
    <>
      <JsonLd data={jsonLdBreadcrumb([{ name: locale === "es" ? "Inicio" : "Home", path: `/${locale}` }, { name: "Blog", path: `/${locale}/blog` }])} />
      {hero?.visible && (
        <PageIntro
        showLogo
          locale={locale}
          eyebrow={pick(hero.eyebrow, locale)}
          title={pick(hero.title, locale)}
          text={pick(hero.text, locale)}
          breadcrumb={[{ label: "Blog" }]}
          actions={
            <>
              <ButtonLink href="/catalogo">{tr(ui.nav.catalog, locale)}</ButtonLink>
              <ButtonLink href="/regalo-ideal" variant="outline">{tr(ui.nav.giftFinder, locale)}</ButtonLink>
            </>
          }
          imageUrl={hero.imageUrl || pageImage("blog")}
          imageAlt={pick(hero.title, locale)}
          visual={{ icons: ["card", "sparkles"], tones: ["rose", "sage"], badge: locale === "es" ? "Ideas y guías" : "Ideas and guides", stat: String(posts.length), statLabel: locale === "es" ? "artículos" : "articles" }}
        />
      )}

      {(!list || list.visible) && (
      <Container className="py-10">
        {list?.visible && pick(list.title, locale) && <h2 className="mb-6 font-serif text-3xl text-ink dark:text-ivory">{pick(list.title, locale)}</h2>}
        {posts.length === 0 ? (
          <p className="rounded-card border border-line bg-paper p-10 text-center text-sm text-muted dark:border-ivory/10 dark:bg-night-raised dark:text-ivory/55">
            {locale === "es" ? "Todavía no hay artículos publicados." : "There are no published posts yet."}
          </p>
        ) : (
          <div className="space-y-8">
            {featured && (
              <LocalLink data-reveal href={`/blog/${featured.slug}`} className="group grid overflow-hidden rounded-card border border-line bg-paper shadow-card transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift md:h-[26rem] md:grid-cols-2 dark:border-ivory/10 dark:bg-night-raised">
                <div className="overflow-hidden">
                  {featured.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={featured.coverImage} alt="" className="aspect-[16/10] h-full w-full photo-warm object-cover transition duration-500 group-hover:scale-[1.03] md:aspect-auto" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={postFallbackImage(0)} alt="" loading="lazy" className="aspect-[16/10] h-full w-full photo-warm object-cover transition duration-700 group-hover:scale-[1.03] md:aspect-auto" />
                  )}
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-mauve-deep dark:text-champagne">{featured.category ?? "Blog"}</p>
                  <h2 className="mt-2 font-serif text-3xl text-ink dark:text-ivory">{featured.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted dark:text-ivory/60">{featured.excerpt}</p>
                  <span className="mt-4 inline-flex items-center gap-2 text-xs text-muted dark:text-ivory/50"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(featured.publishedAt, locale)}</span>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-mauve-deep dark:text-champagne">{locale === "es" ? "Leer artículo" : "Read article"} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                </div>
              </LocalLink>
            )}
            {rest.length > 0 && (
              <div className="grid gap-5 md:grid-cols-3">
                {rest.map((post, index) => (
                  <LocalLink key={post.id} data-reveal style={{ animationDelay: `${index * 65}ms` }} href={`/blog/${post.slug}`} className="group overflow-hidden rounded-card border border-line bg-paper shadow-card transition hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lift dark:border-ivory/10 dark:bg-night-raised">
                    <div className="overflow-hidden">
                      {post.coverImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={post.coverImage} alt="" className="aspect-[16/10] w-full photo-warm object-cover transition duration-500 group-hover:scale-[1.04]" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={postFallbackImage(index + 1)} alt="" loading="lazy" className="aspect-[16/10] w-full photo-warm object-cover transition duration-700 group-hover:scale-[1.03]" />
                      )}
                    </div>
                    <div className="p-5">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-mauve-deep dark:text-champagne">{post.category ?? "Blog"}</p>
                      <h3 className="mt-1 font-serif text-xl text-ink dark:text-ivory">{post.title}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted dark:text-ivory/55">{post.excerpt}</p>
                      <span className="mt-3 inline-flex items-center gap-2 text-[11px] text-muted dark:text-ivory/50"><CalendarDays className="h-3 w-3" /> {formatDate(post.publishedAt, locale)}</span>
                    </div>
                  </LocalLink>
                ))}
              </div>
            )}
          </div>
        )}
      </Container>
      )}

      {cta?.visible && (
        <Container className="pb-16">
          <PageCta
            locale={locale}
            eyebrow={pick(cta.eyebrow, locale) || (locale === "es" ? "Del blog a tu mesa" : "From the blog to your table")}
            title={pick(cta.title, locale) || (locale === "es" ? "¿Buscas un detalle para hoy?" : "Looking for a detail for today?")}
            text={pick(cta.text, locale)}
            primary={{ href: cta.ctaHref || "/catalogo", label: pick(cta.ctaLabel, locale) || tr(ui.nav.catalog, locale) }}
            secondary={{ href: "/regalo-ideal", label: tr(ui.nav.giftFinder, locale) }}
          />
        </Container>
      )}
    </>
  );
}
