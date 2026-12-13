import { Instagram, Facebook, Mail, MapPin, MessageCircle, Clock, ArrowUpRight, Phone, Truck, HandHeart, Wallet } from "lucide-react";
import { LocalLink } from "@/components/locale";
import { NewsletterForm } from "@/components/newsletter-form";
import { FooterColumn } from "@/components/footer-column";
import { Orchid } from "@/components/artwork";
import { site } from "@/lib/site";
import { pick, ui, tr, type Locale } from "@/lib/i18n";
import { deferredImgProps } from "@/lib/img";

/** payments: textos ya resueltos con lo que está activo en el panel (métodos de pago y recogida). */
export type FooterPayments = { short: string; list: string; pickup: boolean };

export function Footer({ locale, hidden = [], rental = false, payments }: { locale: Locale; hidden?: string[]; rental?: boolean; payments: FooterPayments }) {
  const shop = [
    { href: "/catalogo", label: tr(ui.nav.catalog, locale) },
    { href: "/combos", label: tr(ui.nav.combos, locale) },
    { href: "/ofertas", label: tr(ui.nav.offers, locale) },
    { href: "/regalo-ideal", label: tr(ui.nav.giftFinder, locale) },
    { href: "/arma-tu-regalo", label: tr(ui.nav.buildCombo, locale) },
    { href: "/tarjeta-regalo", label: locale === "es" ? "Tarjeta regalo" : "Gift card" }
  ];
  const company = [
    { href: "/sobre", label: tr(ui.nav.about, locale) },
    { href: "/servicios", label: tr(ui.nav.services, locale) },
    { href: "/portafolio", label: tr(ui.nav.portfolio, locale) },
    { href: "/blog", label: tr(ui.nav.blog, locale) },
    { href: "/solicitar-evento", label: tr(ui.nav.event, locale) },
    { href: "/reservar-cita", label: locale === "es" ? "Reservar una cita" : "Book an appointment" },
    ...(rental ? [{ href: "/alquiler", label: locale === "es" ? "Alquila decoración" : "Rent decoration" }] : []),
    { href: "/guias", label: tr(ui.nav.guides, locale) }
  ];
  const help = [
    { href: "/faq", label: tr(ui.nav.faq, locale) },
    { href: "/contacto", label: tr(ui.nav.contact, locale) },
    { href: "/cuenta", label: tr(ui.nav.account, locale) },
    { href: "/politicas/envios", label: tr(ui.footer.shipping, locale) },
    { href: "/politicas/devoluciones", label: tr(ui.footer.returns, locale) }
  ];
  const visibleShop = shop.filter((item) => !hidden.includes(item.href));
  const visibleCompany = company.filter((item) => !hidden.includes(item.href));
  const policies = [
    { href: "/politicas/privacidad", label: tr(ui.footer.privacyPolicy, locale) },
    { href: "/politicas/terminos", label: tr(ui.footer.termsPolicy, locale) },
    { href: "/politicas/cookies", label: tr(ui.footer.cookiesPolicy, locale) }
  ];

  return (
    <footer className="cv-auto relative mt-20 overflow-hidden bg-plum text-ivory sm:mt-24">
      {/* Newsletter band */}
      <div className="relative border-b border-forest/10 bg-clay text-forest dark:border-ivory/10 dark:bg-night-soft dark:text-ivory">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative px-4 py-12 sm:px-8 lg:px-12 lg:py-16">
            <Orchid className="pointer-events-none absolute -bottom-10 right-4 h-52 w-auto text-forest/[0.06] dark:text-champagne/10" strokeWidth={1} />
            <p className="eyebrow text-mauve-deep dark:!text-champagne">{locale === "es" ? "Newsletter" : "Newsletter"}</p>
            <h2 className="mt-4 max-w-md font-serif text-3xl leading-[1.05] text-forest dark:!text-ivory sm:text-4xl">{tr(ui.footer.newsletterTitle, locale)}</h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/70 dark:text-ivory/65">{tr(ui.common.newsletterText, locale)}</p>
            <div className="mt-6"><NewsletterForm locale={locale} tone="light" /></div>
            <p className="mt-3 text-xs text-ink/70 dark:text-ivory/60">{locale === "es" ? "Sin ruido. Solo ideas y fechas que importan." : "No noise. Only ideas and dates that matter."}</p>
          </div>
          <div className="relative hidden min-h-[18rem] lg:block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img {...deferredImgProps("/images/pages/sobre.webp", "(min-width: 1024px) 25vw, 100vw")} alt={locale === "es" ? "Detalle de un montaje de Yahi@rte" : "A Yahi@rte styling detail"} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
            <span className="absolute inset-0 bg-plum/20" aria-hidden />
            <span className="absolute inset-0 ring-1 ring-inset ring-plum/10" aria-hidden />
          </div>
        </div>
      </div>

      <div className="border-b border-ivory/10">
        <div className="mx-auto grid max-w-[84rem] grid-cols-2 gap-px px-4 py-4 sm:grid-cols-4 sm:px-6 lg:px-8">
          {[
            { icon: Truck, es: payments.pickup ? "Envío en Artemisa y recogida gratis" : "Envío a domicilio en Artemisa", en: payments.pickup ? "Delivery in Artemisa and free pickup" : "Home delivery in Artemisa" },
            { icon: HandHeart, es: "Hecho a mano, pieza por pieza", en: "Handmade, piece by piece" },
            { icon: Wallet, es: payments.short, en: payments.short },
            { icon: MessageCircle, es: "Atención directa por WhatsApp", en: "Direct support on WhatsApp" }
          ].map(({ icon: Icon, es, en }) => (
            <div key={es} className="flex items-center gap-2.5 px-2 py-2 text-xs leading-snug text-ivory/70">
              <Icon className="h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} aria-hidden />
              <span>{locale === "es" ? es : en}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mx-auto max-w-[84rem] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_1fr_1fr_1fr]">
          <div>
            <LocalLink href="/" aria-label="Yahi@rte Decoración & Eventos" className="inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/logo-blanco.webp" alt="Yahi@rte Decoración & Eventos" width={320} height={328} loading="lazy" decoding="async" className="h-28 w-auto sm:h-32" />
            </LocalLink>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/80">{tr(ui.footer.about, locale)}</p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/80">
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><span>{site.address}</span></li>
              <li className="flex items-center gap-2.5"><Clock className="h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><span>{pick(site.hours, locale)}</span></li>
              <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><a href={`mailto:${site.email}`} className="transition hover:text-ivory">{site.email}</a></li>
              <li className="flex items-center gap-2.5"><MessageCircle className="h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><a href={`https://wa.me/${site.whatsapp}`} className="inline-flex items-center gap-1 transition hover:text-ivory">WhatsApp {site.phone} <ArrowUpRight className="h-3 w-3" aria-hidden /></a></li>
              {site.phone2 && <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><a href={`tel:${site.phone2.replace(/[^\d+]/g, "")}`} className="transition hover:text-ivory">{site.phone2}</a></li>}
            </ul>
            <div className="mt-6 flex items-center gap-2">
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 text-ivory/70 transition hover:border-champagne hover:bg-champagne hover:text-forest"><Instagram className="h-4 w-4" strokeWidth={1.5} /></a>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 text-ivory/70 transition hover:border-champagne hover:bg-champagne hover:text-forest"><Facebook className="h-4 w-4" strokeWidth={1.5} /></a>
              <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-10 w-10 place-items-center rounded-full border border-ivory/20 text-ivory/70 transition hover:border-champagne hover:bg-champagne hover:text-forest"><MessageCircle className="h-4 w-4" strokeWidth={1.5} /></a>
            </div>
          </div>

          {[
            { title: tr(ui.footer.shop, locale), items: visibleShop },
            { title: tr(ui.footer.company, locale), items: visibleCompany },
            { title: tr(ui.footer.help, locale), items: help }
          ].map((col) => <FooterColumn key={col.title} title={col.title} items={col.items} />)}
        </div>

        <div className="mt-12 flex flex-col gap-5 border-t border-ivory/10 pt-7 text-xs text-ivory/80 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {site.name}. {tr(ui.common.rights, locale)}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {policies.map((p) => <LocalLink key={p.href} href={p.href} className="transition hover:text-champagne">{p.label}</LocalLink>)}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-ivory/70">
          <span className="tag border border-ivory/15 text-ivory/70">{locale === "es" ? "Pagos" : "Payments"}</span>
          <p>{payments.list}</p>
        </div>
      </div>
    </footer>
  );
}
