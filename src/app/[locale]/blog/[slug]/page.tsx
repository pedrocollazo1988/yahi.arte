import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays } from "lucide-react";
import { isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdBreadcrumb } from "@/lib/seo";
import { Artwork, Orchid } from "@/components/artwork";
import { Container } from "@/components/ui";
import { PageCta } from "@/components/page-intro";
import { LocalLink } from "@/components/locale";
import { JsonLd } from "@/components/json-ld";
import { getStorePost, isPageEnabled } from "@/lib/content-store";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const post = await getStorePost(slug, loc);
  if (!post) return {};
  return buildMetadata({
    title: post.title,
    description: post.excerpt,
    locale: loc,
    path: `/${loc}/blog/${slug}`,
    image: post.coverImage ?? undefined
  });
}

const formatDate = (date: Date | null, locale: Locale) =>
  date ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en-US", { day: "numeric", month: "long", year: "numeric" }).format(date) : "";

function Body({ body }: { body: string }) {
  return (
    <div className="space-y-4 text-[15px] leading-7 text-ink/80 dark:text-ivory/70">
      {body.split(/\n{2,}/).map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith("## ")) return <h2 key={index} className="pt-2 font-serif text-2xl text-ink dark:text-ivory">{trimmed.slice(3)}</h2>;
        if (trimmed.startsWith("# ")) return <h2 key={index} className="pt-2 font-serif text-3xl text-ink dark:text-ivory">{trimmed.slice(2)}</h2>;
        return <p key={index}>{trimmed}</p>;
      })}
    </div>
  );
}

export default async function BlogPostPage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("blog"))) notFound();
  const post = await getStorePost(slug, locale);
  if (!post) notFound();
  const readingMinutes = Math.max(1, Math.ceil(post.body.split(/\s+/).length / 190));

  return (
    <>
      <JsonLd data={jsonLdBreadcrumb([{ name: locale === "es" ? "Inicio" : "Home", path: `/${locale}` }, { name: "Blog", path: `/${locale}/blog` }, { name: post.title, path: `/${locale}/blog/${slug}` }])} />
      <div className="relative overflow-hidden">
        <Orchid className="pointer-events-none absolute -right-16 top-16 h-72 w-auto text-forest/[0.05] dark:text-ivory/[0.05]" strokeWidth={0.9} />
        <Container className="relative max-w-3xl py-12">
          <div data-reveal>
            <LocalLink href="/blog" className="inline-flex items-center gap-2 text-xs font-semibold text-mauve-deep dark:text-champagne hover:underline"><ArrowLeft className="h-3.5 w-3.5" /> {locale === "es" ? "Volver al blog" : "Back to blog"}</LocalLink>
            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-mauve-deep dark:text-champagne">{post.category ?? "Blog"}</p>
            <h1 className="mt-2 font-serif text-4xl leading-tight text-ink sm:text-5xl dark:text-ivory">{post.title}</h1>
            <p className="mt-4 text-base leading-relaxed text-muted dark:text-ivory/60">{post.excerpt}</p>
            <p className="mt-4 inline-flex flex-wrap items-center gap-3 text-xs text-muted dark:text-ivory/50">
              <span className="inline-flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5" /> {formatDate(post.publishedAt, locale)}</span>
              <span aria-hidden>·</span>
              <span>{readingMinutes} {locale === "es" ? "min de lectura" : "min read"}</span>
            </p>
          </div>
          <div data-reveal style={{ animationDelay: "100ms" }} className="group mt-8 overflow-hidden rounded-card border border-line shadow-card dark:border-ivory/10">
            {post.coverImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.coverImage} alt="" className="aspect-[16/9] w-full photo-warm object-cover transition duration-700 group-hover:scale-[1.02]" />
            ) : (
              <Artwork icon="card" tone="champagne" className="aspect-[16/9] w-full transition duration-700 group-hover:scale-[1.02]" />
            )}
          </div>
          <article data-reveal style={{ animationDelay: "160ms" }} className="mt-8"><Body body={post.body} /></article>
          <div className="mt-10">
            <PageCta
              locale={locale}
              eyebrow={locale === "es" ? "Del artículo a tu mesa" : "From the article to your table"}
              title={locale === "es" ? "¿Quieres un detalle así?" : "Would you like a detail like this?"}
              text={locale === "es" ? "Explora el catálogo o escríbenos y lo hacemos realidad." : "Browse the catalogue or write to us and we will make it happen."}
              primary={{ href: "/catalogo", label: tr(ui.nav.catalog, locale) }}
              secondary={{ href: "/contacto", label: tr(ui.nav.contact, locale) }}
            />
          </div>
        </Container>
      </div>
    </>
  );
}
