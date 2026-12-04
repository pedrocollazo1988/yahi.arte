import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
import { ContactForm } from "@/components/contact-form";
import { LogoWatermark } from "@/components/logo-watermark";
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
    <Container className="relative py-12">
      <LogoWatermark className="left-0 top-0 h-40 sm:h-56 lg:h-72" />
      <SectionHeading eyebrow={tr(ui.nav.contact, locale)} title={tr(ui.contact.title, locale)} text={tr(ui.contact.subtitle, locale)} />
      <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-3">
          {[
            { icon: MessageCircle, label: "WhatsApp", value: `+${site.whatsapp}`, href: `https://wa.me/${site.whatsapp}` },
            { icon: Mail, label: tr(ui.common.email, locale), value: site.email, href: `mailto:${site.email}` },
            { icon: MapPin, label: tr(ui.common.address, locale), value: site.address },
            { icon: Clock, label: tr(ui.common.hours, locale), value: pick(site.hours, locale) }
          ].map((item) => (
            <div key={item.label} className="flex items-start gap-3 rounded-2xl border border-ink/8 bg-white p-4 dark:border-white/10 dark:bg-[#171717]">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-copper/10 text-copper"><item.icon className="h-4 w-4" /></span>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-muted dark:text-white/55">{item.label}</p>
                {item.href ? <a href={item.href} className="text-sm text-ink hover:text-copper dark:text-white">{item.value}</a> : <p className="text-sm text-ink dark:text-white">{item.value}</p>}
              </div>
            </div>
          ))}
          <div className="overflow-hidden rounded-2xl border border-ink/8 dark:border-white/10">
            <iframe title="Mapa" src="https://www.openstreetmap.org/export/embed.html?bbox=-82.45%2C23.08%2C-82.30%2C23.17&layer=mapnik" className="h-56 w-full" loading="lazy" />
          </div>
        </div>
        <div className="rounded-3xl border border-ink/8 bg-white p-6 dark:border-white/10 dark:bg-[#171717]">
          <ContactForm locale={locale} />
        </div>
      </div>
    </Container>
  );
}
