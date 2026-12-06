import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HeartHandshake, Leaf, MapPin, Sparkles, Star } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { ButtonLink, Container, OrchidDivider } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { getSiteSection, isPageEnabled } from "@/lib/content-store";
import { pageImage } from "@/lib/page-images";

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
  return (
    <>
      {hero?.visible !== false && <PageIntro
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
        visual={{ icons: ["flower", "gift"], tones: ["rose", "champagne"], badge: String(hero?.settings.badgeEs ?? (locale === "es" ? "Hecho a mano" : "Handmade")), stat: "500+", statLabel: locale === "es" ? "regalos entregados" : "gifts delivered" }}
      />}

      <Container className="py-12">
        <div className="grid items-center gap-10 lg:grid-cols-2">
        <div data-reveal className="grid grid-cols-2 gap-3">
          <div className="relative col-span-2 aspect-[4/3] overflow-hidden rounded-[1.6rem] shadow-soft">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={hero?.imageUrl || pageImage("about")} alt={locale === "es" ? "Taller artesanal de Yahi@rte" : "Yahi@rte artisan studio"} loading="lazy" className="h-full w-full object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[1.35rem] shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero/flores.jpg" alt={locale === "es" ? "Flores frescas preparadas a mano" : "Fresh flowers arranged by hand"} loading="lazy" className="h-full w-full object-cover" />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-[1.35rem] shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/hero/mesa.jpg" alt={locale === "es" ? "Mesa decorada para una celebración" : "Table set for a celebration"} loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
        <div data-reveal style={{ animationDelay: "100ms" }}>
          <h2 className="font-serif text-2xl text-ink dark:text-ivory">{story?.title[locale] || tr(ui.about.storyTitle, locale)}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted dark:text-ivory/60">{story?.text[locale] || tr(ui.about.story, locale)}</p>
          <OrchidDivider className="my-6" />
          <h2 className="font-serif text-2xl text-ink dark:text-ivory">{valuesSection?.title[locale] || tr(ui.about.valuesTitle, locale)}</h2>
          <div className="mt-3 space-y-3">
            {valueItems.map((value, index) => (
              <div key={`${value.title}-${index}`} data-reveal style={{ animationDelay: `${index * 70}ms` }} className="flex gap-3 rounded-2xl border border-ink/8 bg-paper p-4 shadow-card transition hover:-translate-y-0.5 hover:border-copper/25 dark:border-ivory/10 dark:bg-night-raised">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-copper/10 text-copper"><Sparkles className="h-4 w-4" /></span>
                <div><p className="text-sm font-semibold text-ink dark:text-ivory">{value.title}</p><p className="text-xs text-muted dark:text-ivory/55">{value.text}</p></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-3">
        {[
          { icon: HeartHandshake, title: tr(ui.about.teamTitle, locale), text: tr(ui.about.teamText, locale) },
          { icon: MapPin, title: tr(ui.about.zoneTitle, locale), text: tr(ui.about.zoneText, locale) },
          { icon: Leaf, title: locale === "es" ? "Materiales con cuidado" : "Careful materials", text: locale === "es" ? "Elegimos flores de temporada y proveedores locales siempre que es posible." : "We choose seasonal flowers and local suppliers whenever possible." }
        ].map((item, index) => (
          <div key={item.title} data-reveal style={{ animationDelay: `${index * 80}ms` }} className="rounded-2xl border border-ink/8 bg-paper p-5 shadow-card transition hover:-translate-y-1 hover:border-copper/25 dark:border-ivory/10 dark:bg-night-raised">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-copper/10 text-copper"><item.icon className="h-5 w-5" /></span>
            <p className="mt-3 font-serif text-lg text-ink dark:text-ivory">{item.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted dark:text-ivory/55">{item.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 grid gap-3 rounded-3xl border border-copper/20 bg-paper/60 p-6 sm:grid-cols-3 dark:bg-paper/5">
        {[
          { value: "500+", label: locale === "es" ? "regalos entregados" : "gifts delivered", icon: HeartHandshake },
          { value: "15", label: locale === "es" ? "provincias" : "provinces", icon: MapPin },
          { value: "4.9", label: locale === "es" ? "valoración media" : "average rating", icon: Star }
        ].map((stat) => (
          <div key={stat.label} className="flex items-center gap-3">
            <stat.icon className="h-5 w-5 text-copper" aria-hidden />
            <div><p className="font-serif text-2xl text-ink dark:text-ivory">{stat.value}</p><p className="text-[10px] uppercase tracking-[0.16em] text-muted dark:text-ivory/50">{stat.label}</p></div>
          </div>
        ))}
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
