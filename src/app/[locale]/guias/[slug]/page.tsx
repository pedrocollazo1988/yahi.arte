import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { guides } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { adaptText, getStoreOptions } from "@/lib/store-options";
import { Container, OrchidDivider } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";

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
  const options = await getStoreOptions();
  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={guide.date}
        title={pick(guide.title, locale)}
        text={pick(guide.excerpt, locale)}
        breadcrumb={[{ label: tr(ui.nav.guides, locale), href: "/guias" }, { label: pick(guide.title, locale) }]}
        visual={{ icons: ["card", "sparkles"], tones: ["rose", "sage"], badge: locale === "es" ? "Guía práctica" : "Practical guide", stat: `${guide.sections.length}`, statLabel: locale === "es" ? "claves" : "keys" }}
      />
      <Container className="py-10">
        <article className="mx-auto max-w-3xl">
          <OrchidDivider className="mb-8" />
          <div className="prose-brand">
            {guide.sections.map((s, index) => (
              <section key={pick(s.h, "es")} data-reveal style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}>
                <h2>{pick(s.h, locale)}</h2>
                <p>{adaptText(pick(s.p, locale), options, locale)}</p>
              </section>
            ))}
          </div>
          <div className="mt-10">
            <PageCta
              locale={locale}
              eyebrow={locale === "es" ? "Pasa de la idea al regalo" : "From idea to gift"}
              title={locale === "es" ? "¿Listo para elegir tu regalo?" : "Ready to choose your gift?"}
              text={locale === "es" ? "Explora el catálogo o cuéntanos qué necesitas." : "Browse the catalogue or tell us what you need."}
              primary={{ href: "/catalogo", label: tr(ui.common.buyGift, locale) }}
              secondary={{ href: "/contacto", label: tr(ui.nav.contact, locale) }}
            />
          </div>
        </article>
      </Container>
    </>
  );
}
