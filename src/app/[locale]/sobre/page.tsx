import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeartHandshake, Leaf, MapPin, Sparkles, Star } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { ButtonLink, Container, OrchidDivider } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { getSiteSection, isPageEnabled } from "@/lib/content-store";
import { pageImage } from "@/lib/page-images";
import { adaptText, getStoreOptions } from "@/lib/store-options";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Sobre Yahi@rte" : "About Yahi@rte",
    description: loc === "es" ? "Una agencia artesanal de regalos y decoración de eventos en Cuba." : "A handmade gift and event decor studio in Cuba.",
    locale: loc,
    path: `/${loc}/sobre`
  });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("about"))) notFound();
  const storeOptions = await getStoreOptions();
  const [hero, story, valuesSection, cta] = await Promise.all([
    getSiteSection("about", "hero"),
    getSiteSection("about", "story"),
    getSiteSection("about", "values"),
    getSiteSection("about", "cta")
  ]);
  const values = (Array.isArray(valuesSection?.settings.items) ? valuesSection.settings.items : []) as Array<{ titleEs?: string; titleEn?: string; textEs?: string; textEn?: string }>;
  const valueItems = values.length
    ? values.map((value) => ({ title: locale === "es" ? value.titleEs ?? "" : value.titleEn ?? value.titleEs ?? "", text: locale === "es" ? value.textEs ?? "" : value.textEn ?? value.textEs ?? "" }))
    : ui.about.values.map((value) => ({ title: pick(value.title, locale), text: pick(value.text, locale) }));
  const team = Array.isArray(story?.settings.team) ? (story.settings.team as Array<{ titleEs?: string; titleEn?: string; textEs?: string; textEn?: string }>) : [];
  const teamItems = team.length
    ? team.map((item) => ({ title: locale === "es" ? item.titleEs ?? "" : item.titleEn ?? item.titleEs ?? "", text: locale === "es" ? item.textEs ?? "" : item.textEn ?? item.textEs ?? "" }))
    : [
        { title: tr(ui.about.teamTitle, locale), text: tr(ui.about.teamText, locale) },
        { title: tr(ui.about.zoneTitle, locale), text: tr(ui.about.zoneText, locale) },
        { title: locale === "es" ? "Materiales con cuidado" : "Careful materials", text: locale === "es" ? "Elegimos flores de temporada y proveedores locales siempre que es posible." : "We choose seasonal flowers and local suppliers whenever possible." }
      ];
  const stats = Array.isArray(story?.settings.stats) ? (story.settings.stats as Array<{ value?: string; labelEs?: string; labelEn?: string }>) : [];
  // Cifras de fábrica sin respaldo (500+, 4.9, 15+) no se enseñan: solo datos reales.
  const unverified = ["500+", "4.9", "4,9", "15+"];
  const statItems = (stats.length
    ? stats.map((item) => ({ value: item.value ?? "", label: locale === "es" ? item.labelEs ?? "" : item.labelEn ?? item.labelEs ?? "" }))
    : [{ value: "Artemisa", label: locale === "es" ? "zona de entrega" : "delivery area" }]
  ).filter((item) => item.value && !unverified.includes(item.value.trim()));
  const rawHeroStat = String(hero?.settings.stat ?? "");
  const heroStat = unverified.includes(rawHeroStat.trim()) ? "" : rawHeroStat;
  const heroStatLabel = heroStat ? String(locale === "es" ? hero?.settings.statLabelEs ?? "" : hero?.settings.statLabelEn ?? hero?.settings.statLabelEs ?? "") : "";
  return (
    <>
      {hero?.visible !== false && <PageIntro
        showLogo
        locale={locale}
        eyebrow={hero?.eyebrow[locale] || tr(ui.nav.about, locale)}
        title={hero?.title[locale] || tr(ui.about.title, locale)}
        text={hero?.text[locale] || tr(ui.about.subtitle, locale)}
        breadcrumb={[{ label: tr(ui.nav.about, locale) }]}
        actions={
          <>
            <ButtonLink href="/contacto">{tr(ui.nav.contact, locale)}</ButtonLink>
            <ButtonLink href="/portafolio" variant="outline">{tr(ui.nav.portfolio, locale)}</ButtonLink>
          </>
        }
        imageUrl={hero?.imageUrl || pageImage("about")}
        imageAlt={hero?.title[locale] || tr(ui.about.title, locale)}
        visual={{ icons: ["flower", "gift"], tones: ["rose", "champagne"], badge: String(hero?.settings.badgeEs ?? (locale === "es" ? "Hecho a mano" : "Handmade")), stat: heroStat, statLabel: heroStatLabel }}
      />}

      <Container className="py-12">
        <div className="grid items-center gap-10 lg:grid-cols-2">
        <div data-reveal className="grid grid-cols-2 gap-3">
          <div className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-card border border-line bg-paper p-2 shadow-card dark:border-ivory/10 dark:bg-night-raised">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero?.imageUrl || pageImage("about")} alt={locale === "es" ? "Taller artesanal de Yahi@rte" : "Yahi@rte artisan studio"} loading="lazy" className="h-full w-full photo-warm object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-card border border-line bg-paper p-2 shadow-card dark:border-ivory/10 dark:bg-night-raised">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero/flores.jpg" alt={locale === "es" ? "Flores frescas preparadas a mano" : "Fresh flowers arranged by hand"} loading="lazy" className="h-full w-full photo-warm object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-card border border-line bg-paper p-2 shadow-card dark:border-ivory/10 dark:bg-night-raised">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero/mesa.jpg" alt={locale === "es" ? "Mesa decorada para una celebración" : "Table set for a celebration"} loading="lazy" className="h-full w-full photo-warm object-cover" />
          </div>
        </div>
        <div data-reveal style={{ animationDelay: "100ms" }}>
          <h2 className="font-serif text-2xl text-ink dark:text-ivory">{story?.title[locale] || tr(ui.about.storyTitle, locale)}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted dark:text-ivory/60">{story?.text[locale] || tr(ui.about.story, locale)}</p>
          <OrchidDivider className="my-6" />
          <h2 className="font-serif text-2xl text-ink dark:text-ivory">{valuesSection?.title[locale] || tr(ui.about.valuesTitle, locale)}</h2>
          <div className="mt-3 space-y-3">
            {valueItems.map((value, index) => (
              <div key={`${value.title}-${index}`} data-reveal style={{ animationDelay: `${index * 70}ms` }} className="flex items-baseline gap-4 border-b border-line py-3 last:border-0 dark:border-ivory/10">
                <span className="num-editorial shrink-0">{String(index + 1).padStart(2, "0")}</span>
                <div><p className="font-serif text-lg text-ink dark:text-ivory">{value.title}</p><p className="mt-0.5 text-xs leading-relaxed text-muted dark:text-ivory/55">{value.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {teamItems.map((raw, index) => {
          const item = { ...raw, text: adaptText(raw.text, storeOptions, locale) };
          const Icon = [HeartHandshake, MapPin, Leaf][index % 3];
          return (
            <div key={`${item.title}-${index}`} data-reveal style={{ animationDelay: `${index * 80}ms` }} className="border-t border-line pt-5 dark:border-ivory/15">
              <Icon className="h-6 w-6 text-champagne-deep dark:text-champagne" strokeWidth={1.4} />
              <p className="mt-3 font-serif text-xl text-ink dark:text-ivory">{item.title}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted dark:text-ivory/55">{item.text}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-12 grid gap-6 border-y border-line py-6 sm:grid-cols-3 dark:border-ivory/10">
        {statItems.map((stat, index) => {
          const Icon = [HeartHandshake, MapPin, Star][index % 3];
          return (
            <div key={`${stat.label}-${index}`} className="flex items-center gap-3">
              <Icon className="h-5 w-5 text-champagne-deep dark:text-champagne" strokeWidth={1.5} aria-hidden />
              <div><p className="font-serif text-2xl text-ink dark:text-ivory">{stat.value}</p><p className="text-xs uppercase tracking-[0.16em] text-muted dark:text-ivory/50">{stat.label}</p></div>
            </div>
          );
        })}
      </div>

      <div className="mt-12">
        {cta?.visible !== false && (
          <PageCta
            locale={locale}
            title={cta?.title[locale] || (locale === "es" ? "Cada detalle cuenta una historia" : "Every detail tells a story")}
            text={cta?.text[locale] || (locale === "es" ? "Escríbenos y cuéntanos qué quieres celebrar. Nos encantará ayudarte." : "Write to us and tell us what you want to celebrate. We would love to help.")}
            primary={{ href: cta?.ctaHref || "/contacto", label: cta?.ctaLabel[locale] || tr(ui.nav.contact, locale) }}
            secondary={{ href: "/portafolio", label: tr(ui.nav.portfolio, locale) }}
          />
        )}
      </div>
      </Container>
    </>
  );
}
