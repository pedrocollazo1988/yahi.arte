import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getBusiness } from "@/lib/business";
import { isLocale, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageCta, PageIntro } from "@/components/page-intro";
import { ContactForm } from "@/components/contact-form";
import { site } from "@/lib/site";
import { getSiteSection, isPageEnabled, type SiteSection } from "@/lib/content-store";
import { pageImage } from "@/lib/page-images";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Contacto" : "Contact",
    description: loc === "es" ? "Escríbenos por WhatsApp o correo. Respondemos en menos de 24 horas laborables." : "Write to us by WhatsApp or email. We reply within 24 business hours.",
    locale: loc,
    path: `/${loc}/contacto`
  });
}

const txt = (section: SiteSection | null, field: "title" | "text" | "eyebrow" | "ctaLabel", locale: Locale) =>
  section?.[field][locale] || section?.[field].es || "";

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("contact"))) notFound();

  const [hero, info, formSection, cta] = await Promise.all([
    getSiteSection("contact", "hero"),
    getSiteSection("contact", "info"),
    getSiteSection("contact", "form"),
    getSiteSection("contact", "cta")
  ]);
  const business = await getBusiness();
  const settings = (info?.settings ?? {}) as Record<string, unknown>;
  const whatsapp = String(settings.whatsapp ?? site.whatsapp);
  const email = String(settings.email ?? site.email);
  const address = String(settings.address ?? site.address);
  const hours = String(locale === "es" ? settings.hoursEs ?? site.hours.es : settings.hoursEn ?? site.hours.en);
  const mapUrl = String(settings.mapUrl ?? "https://www.openstreetmap.org/export/embed.html?bbox=-82.45%2C23.08%2C-82.30%2C23.17&layer=mapnik");

  const items = [
    { icon: MessageCircle, label: "WhatsApp", value: `+${whatsapp}`, href: `https://wa.me/${whatsapp}` },
    ...(business.phone2 ? [{ icon: Phone, label: locale === "es" ? "Otro teléfono" : "Other phone", value: business.phone2, href: `tel:${business.phone2.replace(/[^\d+]/g, "")}` }] : []),
    { icon: Mail, label: tr(ui.common.email, locale), value: email, href: `mailto:${email}` },
    { icon: MapPin, label: tr(ui.common.address, locale), value: address },
    { icon: Clock, label: tr(ui.common.hours, locale), value: hours }
  ];

  return (
    <>
      {hero?.visible !== false && <PageIntro
        showLogo
        locale={locale}
        eyebrow={txt(hero, "eyebrow", locale) || tr(ui.nav.contact, locale)}
        title={txt(hero, "title", locale) || tr(ui.contact.title, locale)}
        text={txt(hero, "text", locale) || tr(ui.contact.subtitle, locale)}
        breadcrumb={[{ label: tr(ui.nav.contact, locale) }]}
        imageUrl={hero?.imageUrl || pageImage("contact")}
        imageAlt={txt(hero, "title", locale) || tr(ui.contact.title, locale)}
        visual={{ icons: ["card", "sparkles"], tones: ["rose", "champagne"], badge: String(hero?.settings.badgeEs ?? (locale === "es" ? "Respuesta en 24 h" : "Reply within 24 h")), stat: String(hero?.settings.stat ?? "24 h"), statLabel: String(locale === "es" ? hero?.settings.statLabelEs ?? "tiempo de respuesta" : hero?.settings.statLabelEn ?? "response time") }}
      />}
      <Container className="py-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div className="space-y-3">
            {info?.visible !== false && (
              <div className="mb-2">
                <h2 className="font-serif text-2xl text-ink dark:text-ivory">{txt(info, "title", locale)}</h2>
                {txt(info, "text", locale) && <p className="mt-1 text-sm text-muted dark:text-ivory/60">{txt(info, "text", locale)}</p>}
              </div>
            )}
            {items.map((item, index) => (
              <div key={item.label} data-reveal style={{ animationDelay: `${index * 60}ms` }} className="flex items-start gap-3 border-b border-line py-4 last:border-0 dark:border-ivory/10">
                <item.icon className="mt-0.5 h-5 w-5 shrink-0 text-champagne-deep dark:text-champagne" strokeWidth={1.5} />
                <div>
                  <p className="text-xs uppercase tracking-wide text-muted dark:text-ivory/55">{item.label}</p>
                  {item.href ? <a href={item.href} className="text-sm text-ink transition hover:text-mauve-deep dark:text-ivory">{item.value}</a> : <p className="text-sm text-ink dark:text-ivory">{item.value}</p>}
                </div>
              </div>
            ))}
            <div className="relative overflow-hidden rounded-card border border-line shadow-card dark:border-ivory/10">
              <iframe title="Mapa" src={mapUrl} className="h-56 w-full" loading="lazy" />
              <span className="pointer-events-none absolute bottom-3 left-3 bg-ivory/95 px-3 py-1.5 text-xs font-semibold text-forest dark:bg-night/85 dark:text-ivory">{address}</span>
            </div>
          </div>
          <div data-reveal style={{ animationDelay: "100ms" }} className="rounded-card border border-line bg-paper p-5 shadow-card sm:p-6 dark:border-ivory/10 dark:bg-night-raised">
            {formSection?.visible !== false && (
              <div className="mb-4">
                <h2 className="font-serif text-2xl text-ink dark:text-ivory">{txt(formSection, "title", locale)}</h2>
                {txt(formSection, "text", locale) && <p className="mt-1 text-sm text-muted dark:text-ivory/60">{txt(formSection, "text", locale)}</p>}
              </div>
            )}
            <ContactForm locale={locale} />
          </div>
        </div>
      </Container>
      {cta && cta.visible !== false && (
        <Container className="pb-16">
          <PageCta
            locale={locale}
            title={txt(cta, "title", locale)}
            text={txt(cta, "text", locale)}
            primary={{ href: cta.ctaHref || `https://wa.me/${whatsapp}`, label: txt(cta, "ctaLabel", locale) || "WhatsApp" }}
          />
        </Container>
      )}
    </>
  );
}
