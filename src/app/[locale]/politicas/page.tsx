import type { Metadata } from "next";
import { policies } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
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
    <>
      <PageIntro
        locale={locale}
        eyebrow={tr(ui.footer.policies, locale)}
        title={tr(ui.policies.title, locale)}
        text={locale === "es" ? "Todo lo que necesitas saber sobre envíos, pagos y privacidad." : "Everything you need to know about shipping, payments and privacy."}
        breadcrumb={[{ label: tr(ui.policies.title, locale) }]}
        visual={{ icons: ["card", "sparkles"], tones: ["rose", "champagne"], badge: locale === "es" ? "Información clara" : "Clear information", stat: String(policies.length), statLabel: locale === "es" ? "documentos" : "documents" }}
      />
      <Container className="py-10">
        <div className="mx-auto grid max-w-3xl gap-3">
          {policies.map((p, index) => (
            <LocalLink key={p.slug} data-reveal style={{ animationDelay: `${index * 55}ms` }} href={`/politicas/${p.slug}`} className="group rounded-2xl border border-ink/8 bg-paper p-5 shadow-card transition hover:-translate-y-0.5 hover:border-copper/30 hover:shadow-soft dark:border-ivory/10 dark:bg-night-raised">
              <p className="font-serif text-lg text-ink transition group-hover:text-copper dark:text-ivory">{pick(p.title, locale)}</p>
              <p className="text-xs text-muted dark:text-ivory/50">{pick(p.sections[0].p, locale).slice(0, 110)}…</p>
            </LocalLink>
          ))}
        </div>
      </Container>
    </>

  );
}
