import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { policies } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { LocalLink } from "@/components/locale";

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) return {};
  return buildMetadata({ title: pick(policy.title, loc), description: pick(policy.sections[0].p, loc), locale: loc, path: `/${loc}/politicas/${slug}` });
}

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export default async function PolicyPage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) notFound();
  return (
    <Container className="py-12">
      <div className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-xs text-muted dark:text-white/50">
          <LocalLink href="/" className="hover:text-champagne">{tr(ui.nav.home, locale)}</LocalLink> <span aria-hidden>/</span>
          <LocalLink href="/politicas" className="hover:text-champagne"> {tr(ui.policies.title, locale)}</LocalLink>
        </nav>
        <h1 className="mt-3 font-serif text-3xl text-ink dark:text-white">{pick(policy.title, locale)}</h1>
        <p className="mt-1 text-xs text-muted dark:text-white/40">{tr(ui.policies.updated, locale)}: {policy.updated}</p>
        <p className="mt-4 rounded-xl bg-champagne/10 px-4 py-3 text-xs text-champagne">{tr(ui.policies.draft, locale)}</p>
        <div className="mt-8 space-y-6">
          {policy.sections.map((s) => (
            <section key={pick(s.h, "es")}>
              <h2 className="font-serif text-xl text-ink dark:text-white">{pick(s.h, locale)}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted dark:text-white/60">{pick(s.p, locale)}</p>
            </section>
          ))}
        </div>
      </div>
    </Container>
  );
}
