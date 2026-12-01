import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guides } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, OrchidDivider } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { ButtonLink } from "@/components/ui";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) return {};
  return buildMetadata({ title: pick(guide.title, loc), description: pick(guide.excerpt, loc), locale: loc, path: `/${loc}/guias/${slug}` });
}

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export default async function GuidePage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const guide = guides.find((g) => g.slug === slug);
  if (!guide) notFound();
  return (
    <Container className="py-12">
      <article className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-xs text-muted dark:text-white/50">
          <LocalLink href="/" className="hover:text-champagne">{tr(ui.nav.home, locale)}</LocalLink> <span aria-hidden>/</span>
          <LocalLink href="/guias" className="hover:text-champagne"> {tr(ui.nav.guides, locale)}</LocalLink>
        </nav>
        <p className="mt-4 text-[11px] uppercase tracking-[0.2em] text-champagne">{guide.date}</p>
        <h1 className="mt-2 font-serif text-3xl leading-tight text-ink sm:text-4xl dark:text-white">{pick(guide.title, locale)}</h1>
        <p className="mt-3 text-base leading-relaxed text-muted dark:text-white/60">{pick(guide.excerpt, locale)}</p>
        <OrchidDivider className="my-8" />
        <div className="prose-brand">
          {guide.sections.map((s) => (
            <section key={pick(s.h, "es")}>
              <h2>{pick(s.h, locale)}</h2>
              <p>{pick(s.p, locale)}</p>
            </section>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-ink p-6 text-center text-white dark:bg-[#171717]">
          <p className="font-serif text-xl">{locale === "es" ? "¿Listo para elegir tu regalo?" : "Ready to choose your gift?"}</p>
          <ButtonLink href="/catalogo" className="mt-4 bg-champagne text-ink hover:bg-champagne-light">{tr(ui.common.buyGift, locale)}</ButtonLink>
        </div>
      </article>
    </Container>
  );
}
