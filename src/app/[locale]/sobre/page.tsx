import type { Metadata } from "next";
import { HeartHandshake, Leaf, MapPin, Sparkles } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Artwork } from "@/components/artwork";
import { LogoWatermark } from "@/components/logo-watermark";
import { Container, OrchidDivider, SectionHeading } from "@/components/ui";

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
  return (
    <Container className="relative py-12">
      <LogoWatermark className="right-0 top-0 h-40 sm:h-56 lg:h-72" />
      <SectionHeading eyebrow={tr(ui.nav.about, locale)} title={tr(ui.about.title, locale)} text={tr(ui.about.subtitle, locale)} />
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="grid grid-cols-2 gap-3">
          <Artwork icon="flower" tone="rose" className="aspect-[3/4] rounded-3xl" />
          <div className="mt-8 space-y-3">
            <Artwork icon="gift" tone="champagne" className="aspect-square rounded-3xl" />
            <Artwork icon="sparkles" tone="sage" className="aspect-square rounded-3xl" />
          </div>
        </div>
        <div>
          <h2 className="font-serif text-2xl text-ink dark:text-white">{tr(ui.about.storyTitle, locale)}</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted dark:text-white/60">{tr(ui.about.story, locale)}</p>
          <OrchidDivider className="my-6" />
          <h2 className="font-serif text-2xl text-ink dark:text-white">{tr(ui.about.valuesTitle, locale)}</h2>
          <div className="mt-3 space-y-3">
            {ui.about.values.map((v) => (
              <div key={v.title.es} className="flex gap-3 rounded-2xl border border-ink/8 bg-white p-4 dark:border-white/10 dark:bg-[#171717]">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-copper/10 text-copper"><Sparkles className="h-4 w-4" /></span>
                <div><p className="text-sm font-semibold text-ink dark:text-white">{pick(v.title, locale)}</p><p className="text-xs text-muted dark:text-white/55">{pick(v.text, locale)}</p></div>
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
        ].map((item) => (
          <div key={item.title} className="rounded-2xl border border-ink/8 bg-white p-5 dark:border-white/10 dark:bg-[#171717]">
            <item.icon className="h-5 w-5 text-copper" />
            <p className="mt-3 font-serif text-lg text-ink dark:text-white">{item.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-muted dark:text-white/55">{item.text}</p>
          </div>
        ))}
      </div>
    </Container>
  );
}
