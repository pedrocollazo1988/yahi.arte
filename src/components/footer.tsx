import { Instagram, Facebook, Mail, MapPin, MessageCircle, Clock } from "lucide-react";
import { LocalLink } from "@/components/locale";
import { Logo } from "@/components/logo";
import { NewsletterForm } from "@/components/newsletter-form";
import { OrchidDivider } from "@/components/ui";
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
    <footer className="mt-20 border-t border-ink/10 bg-ivory dark:border-white/10 dark:bg-[#0f0f0f]">
      <div className="h-1 w-full bg-copper" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted dark:text-white/60">{tr(ui.footer.about, locale)}</p>
            <ul className="mt-5 space-y-2 text-sm text-muted dark:text-white/60">
              <li className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-copper" /><span>{site.address}</span></li>
              <li className="flex items-center gap-2"><Clock className="h-4 w-4 shrink-0 text-copper-deep" /><span>{pick(site.hours, locale)}</span></li>
              <li className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-copper" /><a href={`mailto:${site.email}`} className="hover:text-ink dark:hover:text-white">{site.email}</a></li>
              <li className="flex items-center gap-2"><MessageCircle className="h-4 w-4 shrink-0 text-copper" /><a href={`https://wa.me/${site.whatsapp}`} className="hover:text-ink dark:hover:text-white">WhatsApp</a></li>
            </ul>
            <div className="mt-5 flex items-center gap-3">
              <a href={site.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 text-ink/70 transition hover:border-transparent hover:bg-copper-solid hover:text-white dark:border-white/15 dark:text-white/70"><Instagram className="h-4 w-4" /></a>
              <a href={site.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-9 w-9 place-items-center rounded-full border border-ink/15 text-ink/70 transition hover:border-transparent hover:bg-copper-solid hover:text-white dark:border-white/15 dark:text-white/70"><Facebook className="h-4 w-4" /></a>
            </div>
          </div>

          {[
            { title: tr(ui.footer.shop, locale), items: visibleShop },
            { title: tr(ui.footer.company, locale), items: visibleCompany },
            { title: tr(ui.footer.help, locale), items: help }
          ].map((col) => (
            <div key={col.title}>
              <h3 className="font-serif text-lg text-ink dark:text-white">{col.title}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-muted dark:text-white/60">
                {col.items.map((item) => (
                  <li key={item.href}><LocalLink href={item.href} className="transition hover:text-copper">{item.label}</LocalLink></li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-ink/10 pt-8 dark:border-white/10">
          <div className="flex flex-col items-center gap-4 text-center">
            <OrchidDivider />
            <p className="font-serif text-xl text-ink dark:text-white">{tr(ui.footer.newsletterTitle, locale)}</p>
            <p className="text-sm text-muted dark:text-white/60">{tr(ui.common.newsletterText, locale)}</p>
            <NewsletterForm locale={locale} />
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-ink/10 pt-6 text-xs text-muted sm:flex-row dark:border-white/10 dark:text-white/50">
          <p>© {new Date().getFullYear()} {site.name}. {tr(ui.common.rights, locale)}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            {policies.map((p) => <LocalLink key={p.href} href={p.href} className="hover:text-copper">{p.label}</LocalLink>)}
          </div>
        </div>
        <p className="mt-4 text-center text-[11px] text-muted/80 dark:text-white/50">{tr(ui.footer.payments, locale)}</p>
      </div>
    </footer>
  );
}
