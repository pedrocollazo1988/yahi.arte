import type { Metadata } from "next";
import { guides } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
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
    <Container className="py-12">
      <SectionHeading eyebrow={tr(ui.nav.guides, locale)} title={tr(ui.nav.guides, locale)} />
      <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-3">
        {guides.map((g) => (
          <LocalLink key={g.slug} href={`/guias/${g.slug}`} className="rounded-2xl border border-ink/8 bg-white p-5 transition hover:border-champagne dark:border-white/10 dark:bg-[#171717]">
            <p className="text-[11px] uppercase tracking-wide text-champagne">{g.date}</p>
            <h2 className="mt-2 font-serif text-lg leading-snug text-ink dark:text-white">{pick(g.title, locale)}</h2>
            <p className="mt-2 text-xs leading-relaxed text-muted dark:text-white/55">{pick(g.excerpt, locale)}</p>
          </LocalLink>
        ))}
      </div>
    </Container>
  );
}
