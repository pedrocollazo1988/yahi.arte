import type { Metadata } from "next";
import { guides } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { LocalLink } from "@/components/locale";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: tr(ui.nav.guides, loc), description: loc === "es" ? "Guías para regalar y planificar eventos en Cuba." : "Guides to gifting and planning events in Cuba.", locale: loc, path: `/${loc}/guias` });
}

export default async function GuidesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={tr(ui.nav.guides, locale)}
        title={tr(ui.nav.guides, locale)}
        text={locale === "es" ? "Consejos breves para regalar y planificar eventos en Cuba." : "Short tips for gifting and planning events in Cuba."}
        breadcrumb={[{ label: tr(ui.nav.guides, locale) }]}
        visual={{ icons: ["card", "sparkles"], tones: ["rose", "sage"], badge: locale === "es" ? "Ideas prácticas" : "Practical ideas", stat: String(guides.length), statLabel: locale === "es" ? "guías" : "guides" }}
      />
      <Container className="py-10">
        <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-3">
          {guides.map((g, index) => (
            <LocalLink key={g.slug} data-reveal style={{ animationDelay: `${index * 65}ms` }} href={`/guias/${g.slug}`} className="group rounded-card border border-ink/8 bg-paper p-5 shadow-card transition hover:-translate-y-1 hover:border-copper/30 hover:shadow-soft dark:border-ivory/10 dark:bg-night-raised">
              <p className="text-[11px] uppercase tracking-wide text-copper">{g.date}</p>
              <h2 className="mt-2 font-serif text-lg leading-snug text-ink transition group-hover:text-copper dark:text-ivory">{pick(g.title, locale)}</h2>
              <p className="mt-2 text-xs leading-relaxed text-muted dark:text-ivory/55">{pick(g.excerpt, locale)}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-copper">{locale === "es" ? "Leer guía" : "Read guide"} →</span>
            </LocalLink>
          ))}
        </div>
      </Container>
    </>
  );
}
