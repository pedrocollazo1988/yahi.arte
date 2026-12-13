import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { policies } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { LocalLink } from "@/components/locale";
import { getBusiness } from "@/lib/business";
import { adaptText, getStoreOptions, type StoreOptions } from "@/lib/store-options";
import type { Policy } from "@/data";

/** Párrafos separados por línea en blanco; las líneas que empiezan por «• » forman una lista. */
function PolicyText({ text }: { text: string }) {
  return (
    <div className="mt-2 space-y-3 text-sm leading-relaxed text-muted dark:text-ivory/70">
      {text.split(/\n\s*\n/).map((block, index) => {
        const lines = block.split("\n").map((line) => line.trim()).filter(Boolean);
        const intro = lines.filter((line) => !line.startsWith("• "));
        const items = lines.filter((line) => line.startsWith("• ")).map((line) => line.slice(2));
        return (
          <div key={index} className="space-y-2">
            {intro.map((line) => <p key={line}>{line}</p>)}
            {items.length > 0 && (
              <ul className="space-y-1.5 pl-1">
                {items.map((item) => (
                  <li key={item} className="flex gap-2.5"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary dark:bg-champagne" aria-hidden />{item}</li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

const anchor = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Params = Promise<{ locale: string; slug: string }>;

/** Quita lo que habla de pasarelas o de la recogida cuando están desactivadas en el panel. */
function visibleSections(policy: Policy, options: StoreOptions, locale: Locale) {
  return policy.sections
    .filter((section) => {
      if (!section.when) return true;
      const not = section.when.startsWith("!");
      const on = options[section.when.replace("!", "") as "pickup" | "online" | "cash"];
      return not ? !on : on;
    })
    .map((section) => ({ h: pick(section.h, locale), p: adaptText(pick(section.p, locale), options, locale) }))
    .filter((section) => section.p.trim());
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) return {};
  return buildMetadata({ title: pick(policy.title, loc), description: pick(policy.intro, loc), locale: loc, path: `/${loc}/politicas/${slug}` });
}

export function generateStaticParams() {
  return policies.map((p) => ({ slug: p.slug }));
}

export default async function PolicyPage({ params }: { params: Params }) {
  const { locale: raw, slug } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const policy = policies.find((p) => p.slug === slug);
  if (!policy) notFound();
  const [business, options] = await Promise.all([getBusiness(), getStoreOptions()]);
  const sections = visibleSections(policy, options, locale);
  const es = locale === "es";
  const others = policies.filter((item) => item.slug !== policy.slug);
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-copper/10 blur-3xl" aria-hidden />
      <Container className="relative py-12">
      <div data-reveal className="mx-auto max-w-3xl">
        <nav aria-label="Breadcrumb" className="text-xs text-muted dark:text-ivory/50">
          <LocalLink href="/" className="hover:text-copper">{tr(ui.nav.home, locale)}</LocalLink> <span aria-hidden>/</span>
          <LocalLink href="/politicas" className="hover:text-copper"> {tr(ui.policies.title, locale)}</LocalLink>
        </nav>
        <h1 className="mt-3 font-serif text-3xl text-ink dark:text-ivory">{pick(policy.title, locale)}</h1>
        <p className="mt-1 text-xs text-muted dark:text-ivory/55">{tr(ui.policies.updated, locale)}: {policy.updated}</p>
        <p className="mt-4 text-base leading-relaxed text-ink/80 dark:text-ivory/80">{pick(policy.intro, locale)}</p>
        <nav aria-label={es ? "En esta página" : "On this page"} className="mt-6 rounded-card border border-line bg-paper p-5 dark:border-ivory/10 dark:bg-night-raised">
          <p className="text-xs font-semibold uppercase tracking-wide text-ink/70 dark:text-ivory/70">{es ? "En esta página" : "On this page"}</p>
          <ol className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
            {sections.map((section, index) => (
              <li key={section.h}><a href={`#${anchor(section.h)}`} className="text-primary underline-offset-2 hover:underline dark:text-champagne">{index + 1}. {section.h}</a></li>
            ))}
          </ol>
        </nav>
        <div className="mt-8 space-y-8">
          {sections.map((s, index) => (
            <section key={s.h} id={anchor(s.h)} className="scroll-mt-28" data-reveal style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}>
              <h2 className="font-serif text-xl text-ink dark:text-ivory">{index + 1}. {s.h}</h2>
              <PolicyText text={s.p} />
            </section>
          ))}
          <section id="contacto" className="scroll-mt-28 rounded-card border border-line bg-paper p-5 dark:border-ivory/10 dark:bg-night-raised">
            <h2 className="font-serif text-xl text-ink dark:text-ivory">{es ? "Contacto" : "Contact"}</h2>
            <p className="mt-2 text-sm text-muted dark:text-ivory/70">{es ? "Para cualquier duda sobre esta política, escríbenos:" : "For any question about this policy, write to us:"}</p>
            <ul className="mt-3 space-y-1.5 text-sm text-ink dark:text-ivory">
              <li><strong>{business.name}</strong> · {business.address}</li>
              {business.email && <li>{es ? "Correo" : "Email"}: <a href={`mailto:${business.email}`} className="text-primary underline underline-offset-2 dark:text-champagne">{business.email}</a></li>}
              {business.whatsapp && <li>WhatsApp: <a href={`https://wa.me/${business.whatsapp}`} className="text-primary underline underline-offset-2 dark:text-champagne" rel="noopener noreferrer" target="_blank">{business.phone || `+${business.whatsapp}`}</a></li>}
              {business.phone2 && <li>{locale === "es" ? "Otro teléfono" : "Other phone"}: <a href={`tel:${business.phone2.replace(/[^\d+]/g, "")}`} className="text-primary underline underline-offset-2 dark:text-champagne">{business.phone2}</a></li>}
            </ul>
          </section>
          <nav aria-label={es ? "Otras políticas" : "Other policies"} className="border-t border-line pt-6 dark:border-ivory/10">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink/70 dark:text-ivory/70">{es ? "Otras políticas" : "Other policies"}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {others.map((item) => (
                <LocalLink key={item.slug} href={`/politicas/${item.slug}`} className="rounded-pill border border-line px-3.5 py-1.5 text-sm text-ink transition hover:border-primary/40 hover:text-primary dark:border-ivory/15 dark:text-ivory dark:hover:text-champagne">{pick(item.title, locale)}</LocalLink>
              ))}
            </div>
          </nav>
        </div>
      </div>
    </Container>
    </div>
  );
}
