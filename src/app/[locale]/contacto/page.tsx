import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { ContactForm } from "@/components/contact-form";
import { site } from "@/lib/site";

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

export default async function ContactPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={tr(ui.nav.contact, locale)}
        title={tr(ui.contact.title, locale)}
        text={tr(ui.contact.subtitle, locale)}
        breadcrumb={[{ label: tr(ui.nav.contact, locale) }]}
        visual={{ icons: ["card", "sparkles"], tones: ["rose", "champagne"], badge: locale === "es" ? "Respuesta en 24 h" : "Reply within 24 h", stat: "24 h", statLabel: locale === "es" ? "tiempo de respuesta" : "response time" }}
      />
      <Container className="py-10">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          {[
            { icon: MessageCircle, label: "WhatsApp", value: `+${site.whatsapp}`, href: `https://wa.me/${site.whatsapp}` },
            { icon: Mail, label: tr(ui.common.email, locale), value: site.email, href: `mailto:${site.email}` },
            { icon: MapPin, label: tr(ui.common.address, locale), value: site.address },
            { icon: Clock, label: tr(ui.common.hours, locale), value: pick(site.hours, locale) }
          ].map((item, index) => (
            <div key={item.label} data-reveal style={{ animationDelay: `${index * 60}ms` }} className="flex items-start gap-3 rounded-2xl border border-ink/8 bg-paper p-4 shadow-card transition hover:-translate-y-0.5 hover:border-copper/25 dark:border-ivory/10 dark:bg-night-raised">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-copper/10 text-copper"><item.icon className="h-4 w-4" /></span>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted dark:text-ivory/55">{item.label}</p>
                {item.href ? <a href={item.href} className="text-sm text-ink transition hover:text-copper dark:text-ivory">{item.value}</a> : <p className="text-sm text-ink dark:text-ivory">{item.value}</p>}
              </div>
            </div>
          ))}
          <div className="relative overflow-hidden rounded-2xl border border-ink/8 dark:border-ivory/10">
            <iframe title="Mapa" src="https://www.openstreetmap.org/export/embed.html?bbox=-82.45%2C23.08%2C-82.30%2C23.17&layer=mapnik" className="h-56 w-full" loading="lazy" />
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-paper/90 px-3 py-1.5 text-[10px] font-semibold text-ink shadow-sm backdrop-blur dark:bg-night/60 dark:text-ivory">{locale === "es" ? "La Habana, Cuba" : "Havana, Cuba"}</span>
          </div>
        </div>
        <div data-reveal style={{ animationDelay: "100ms" }} className="rounded-3xl border border-ink/8 bg-paper p-6 shadow-card dark:border-ivory/10 dark:bg-night-raised">
          <ContactForm locale={locale} />
        </div>
      </div>
      </Container>
    </>
  );
}
