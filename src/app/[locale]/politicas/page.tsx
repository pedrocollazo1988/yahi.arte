import type { Metadata } from "next";
import { policies } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
import { LocalLink } from "@/components/locale";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: tr(ui.policies.title, loc), description: tr(ui.policies.title, loc), locale: loc, path: `/${loc}/politicas` });
}

export default async function PoliciesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  return (
    <Container className="py-12">
      <SectionHeading eyebrow={tr(ui.footer.policies, locale)} title={tr(ui.policies.title, locale)} />
      <div className="mx-auto grid max-w-3xl gap-3">
        {policies.map((p) => (
          <LocalLink key={p.slug} href={`/politicas/${p.slug}`} className="rounded-2xl border border-ink/8 bg-white p-5 transition hover:border-champagne dark:border-white/10 dark:bg-[#171717]">
            <p className="font-serif text-lg text-ink dark:text-white">{pick(p.title, locale)}</p>
            <p className="text-xs text-muted dark:text-white/50">{pick(p.sections[0].p, locale).slice(0, 110)}…</p>
          </LocalLink>
        ))}
      </div>
    </Container>
  );
}
