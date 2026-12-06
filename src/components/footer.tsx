import { Instagram, Facebook, Mail, MapPin, MessageCircle, Clock, CreditCard } from "lucide-react";
import { LocalLink } from "@/components/locale";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter-form";
import { FooterColumn } from "@/components/footer-column";
import { OrchidDivider } from "@/components/ui";
import { Orchid } from "@/components/artwork";
import { site } from "@/lib/site";
import { pick, ui, tr, type Locale } from "@/lib/i18n";

export function Footer({ locale, hidden = [] }: { locale: Locale; hidden?: string[] }) {
  const shop = [
    { href: "/catalogo", label: tr(ui.nav.catalog, locale) },
    { href: "/combos", label: tr(ui.nav.combos, locale) },
    { href: "/ofertas", label: tr(ui.nav.offers, locale) },
    { href: "/regalo-ideal", label: tr(ui.nav.giftFinder, locale) },
    { href: "/arma-tu-regalo", label: tr(ui.nav.buildCombo, locale) }
  ];
  const company = [
    { href: "/sobre", label: tr(ui.nav.about, locale) },
    { href: "/servicios", label: tr(ui.nav.services, locale) },
    { href: "/portafolio", label: tr(ui.nav.portfolio, locale) },
    { href: "/blog", label: tr(ui.nav.blog, locale) },
    { href: "/solicitar-evento", label: tr(ui.nav.event, locale) },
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
    <footer className="relative mt-24 overflow-hidden border-t border-champagne/25 bg-ink text-ivory">
      <Orchid className="pointer-events-none absolute -right-16 -top-16 h-80 w-auto text-ivory/[0.06]" />
      <Orchid className="pointer-events-none absolute -bottom-20 left-[8%] h-64 w-auto rotate-12 text-ivory/[0.04]" />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo onDark className="h-16" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ivory/60">{tr(ui.footer.about, locale)}</p>
            <ul className="mt-6 space-y-3 text-sm text-ivory/60">
              <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><span>{site.address}</span></li>
              <li className="flex items-center gap-2.5"><Clock className="h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><span>{pick(site.hours, locale)}</span></li>
              <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><a href={`mailto:${site.email}`} className="transition hover:text-ivory">{site.email}</a></li>
              <li className="flex items-center gap-2.5"><MessageCircle className="h-4 w-4 shrink-0 text-champagne" strokeWidth={1.5} /><a href={`https://wa.me/${site.whatsapp}`} className="transition hover:text-ivory">WhatsApp</a></li>
            </ul>
            <div className="mt-6 flex items-center gap-3">
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-ivory/15 text-ivory/70 transition hover:border-champagne hover:bg-champagne hover:text-ink"><Instagram className="h-4 w-4" strokeWidth={1.5} /></a>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-11 w-11 place-items-center rounded-full border border-ivory/15 text-ivory/70 transition hover:border-champagne hover:bg-champagne hover:text-ink"><Facebook className="h-4 w-4" strokeWidth={1.5} /></a>
            </div>
          </div>

          {[
            { title: tr(ui.footer.shop, locale), items: visibleShop },
            { title: tr(ui.footer.company, locale), items: visibleCompany },
            { title: tr(ui.footer.help, locale), items: help }
          ].map((col) => <FooterColumn key={col.title} title={col.title} items={col.items} />)}
        </div>

        <div className="mt-14 border-t border-ivory/10 pt-10">
          <div className="flex flex-col items-center gap-4 text-center">
            <OrchidDivider className="text-champagne" />
            <p className="font-serif text-2xl text-ivory">{tr(ui.footer.newsletterTitle, locale)}</p>
            <p className="max-w-xl text-sm text-ivory/55">{tr(ui.common.newsletterText, locale)}</p>
            <NewsletterForm locale={locale} />
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ivory/10 pt-6 text-xs text-ivory/45 sm:flex-row">
          <p>© {new Date().getFullYear()} {site.name}. {tr(ui.common.rights, locale)}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {policies.map((p) => <LocalLink key={p.href} href={p.href} className="transition hover:text-champagne">{p.label}</LocalLink>)}
          </div>
        </div>
        <p className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-ivory/40">
          <CreditCard className="h-3.5 w-3.5 text-champagne" strokeWidth={1.5} aria-hidden />
          {tr(ui.footer.payments, locale)}
        </p>
      </div>
    </footer>
  );
}
