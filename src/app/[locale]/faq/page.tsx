import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { faqs } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdFaq } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { JsonLd } from "@/components/json-ld";
import { LocalLink } from "@/components/locale";
import { getSiteSection, isPageEnabled } from "@/lib/content-store";
import { adaptText, getStoreOptions } from "@/lib/store-options";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Preguntas frecuentes" : "Frequently asked questions",
    description: loc === "es" ? "Pagos, entregas, personalización y reservas de eventos: todo lo que necesitas saber." : "Payments, delivery, personalisation and event bookings: everything you need to know.",
    locale: loc,
    path: `/${loc}/faq`
  });
}

export default async function FaqPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("faq"))) notFound();
  const [hero, list, options] = await Promise.all([getSiteSection("faq", "hero"), getSiteSection("faq", "list"), getStoreOptions()]);
  const managed = (Array.isArray(list?.settings.items) ? list.settings.items : []) as Array<{ qEs?: string; qEn?: string; aEs?: string; aEn?: string }>;
  // Las respuestas admiten {{pagos}} y líneas «[online] …» / «[pickup] …»: así no se nombran pasarelas apagadas en el panel.
  const items = (managed.length
    ? managed.map((item) => ({ q: locale === "es" ? item.qEs ?? "" : item.qEn ?? item.qEs ?? "", a: locale === "es" ? item.aEs ?? "" : item.aEn ?? item.aEs ?? "" })).filter((item) => item.q)
    : faqs.map((f) => ({ q: pick(f.q, locale), a: pick(f.a, locale) })))
    .map((item) => ({ q: item.q, a: adaptText(item.a, options, locale) }))
    .filter((item) => item.a.trim());
  return (
    <>
      <JsonLd data={jsonLdFaq(items)} />
      <PageIntro
        locale={locale}
        eyebrow={hero?.eyebrow[locale] || tr(ui.nav.faq, locale)}
        title={hero?.title[locale] || tr(ui.faq.title, locale)}
        text={hero?.text[locale] || tr(ui.faq.subtitle, locale)}
        breadcrumb={[{ label: tr(ui.nav.faq, locale) }]}
        visual={{ icons: ["sparkles", "card"], tones: ["rose", "champagne"], badge: String(hero?.settings.badgeEs ?? (locale === "es" ? "Respuestas claras" : "Clear answers")), stat: String(items.length), statLabel: locale === "es" ? "preguntas" : "questions" }}
      />
      <Container className="py-10">
        <div className="mx-auto max-w-3xl divide-y divide-ink/8 dark:divide-ivory/10">
          {items.map((f, index) => (
            <details key={f.q} data-reveal style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }} className="group py-4">
              <summary className="flex items-center justify-between gap-4 text-base font-medium text-ink dark:text-ivory">
                {f.q}<span className="faq-plus text-xl text-mauve-deep dark:text-champagne transition">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-center text-sm text-muted dark:text-ivory/50">
          {locale === "es" ? "¿No encuentras tu respuesta?" : "Can't find your answer?"}{" "}
          <LocalLink href="/contacto" className="font-medium text-mauve-deep dark:text-champagne">{tr(ui.nav.contact, locale)}</LocalLink>
        </p>
      </Container>
    </>
  );
}
