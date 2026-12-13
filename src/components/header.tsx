"use client";

import { AnimatePresence, m } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "@/components/store-provider";
import { useCustomer } from "@/components/customer-provider";
import { useLocale, LocalLink } from "@/components/locale";
import { Logo } from "@/components/logo";
import { OrchidLegacy } from "@/components/artwork";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ZonePicker, type DeliveryArea } from "@/components/zone-picker";
import { WalkingGift } from "@/components/walking-gift";
import { ui, tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const NOTICE_KEY = "yahi-notice-dismissed";

/** promo: cupón anunciado desde Panel → Marketing → Cupones («Anunciar en la barra»). Sin él, la barra no muestra descuentos. */
export type HeaderPromo = { code: string; short: string; long: string } | null;

export function Header({ hidden = [], areas = [], pickup = false, promo = null }: { hidden?: string[]; areas?: DeliveryArea[]; pickup?: boolean; promo?: HeaderPromo }) {
  const locale = useLocale();
  const pathname = usePathname() || `/${locale}`;
  const { count, wishlist, mounted, openCart } = useStore();
  const { authenticated, email, name, openAuth } = useCustomer();
  // Sin sesión, la cuenta y los favoritos abren la ventana de acceso en vez de cambiar de página.
  const accountClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (authenticated) return;
    event.preventDefault();
    openAuth({ next: `/${locale}/cuenta` });
  };
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [notice, setNotice] = useState(true);

  const accountName = (name?.trim() || email?.split("@")[0] || "").trim();
  const accountInitial = accountName.slice(0, 1).toUpperCase();
  const accountLabel = authenticated && accountName
    ? locale === "es" ? `Cuenta de ${accountName}` : `${accountName}'s account`
    : tr(ui.nav.account, locale);

  useEffect(() => { setOpen(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => {
    setNotice(window.sessionStorage.getItem(NOTICE_KEY) !== "1");
    // Umbral con margen (entra a 96 px, sale a 8 px): al encoger la barra el navegador
    // reajusta el scroll unos píxeles y, con un solo umbral, la barra parpadeaba.
    const onScroll = () => setScrolled((was) => (was ? window.scrollY > 8 : window.scrollY > 96));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const dismissNotice = () => {
    setNotice(false);
    window.sessionStorage.setItem(NOTICE_KEY, "1");
  };

  const nav = [
    { href: "/", label: tr(ui.nav.home, locale) },
    { href: "/catalogo", label: tr(ui.nav.catalog, locale) },
    { href: "/combos", label: tr(ui.nav.combos, locale) },
    { href: "/servicios", label: tr(ui.nav.services, locale) },
    { href: "/portafolio", label: tr(ui.nav.portfolio, locale) },
    { href: "/blog", label: tr(ui.nav.blog, locale) },
    { href: "/sobre", label: tr(ui.nav.about, locale) },
    { href: "/contacto", label: tr(ui.nav.contact, locale) }
  ];
  const visibleNav = nav.filter((item) => !hidden.includes(item.href));
  const isActive = (href: string) => {
    const clean = pathname.replace(/^\/(es|en)/, "") || "/";
    return href === "/" ? clean === "/" : clean.startsWith(href);
  };

  return (
    <>
      <div className={cn("overflow-hidden bg-plum text-ivory transition-[max-height,opacity] duration-300 ease-out", !promo && "hidden sm:block", !notice ? "max-h-0 opacity-0" : "max-h-16 opacity-100")}>
        <div className="mx-auto flex min-h-11 max-w-[84rem] items-center gap-3 px-4 py-2 text-[12px] sm:px-6 lg:px-8">
          <p className="min-w-0 flex-1 truncate font-medium tracking-[0.01em]">
            {promo && (
              <>
                <span className="flex items-center gap-2 sm:hidden">
                  <span>{promo.short}</span>
                  <span className="rounded-full bg-ivory/15 px-2 py-0.5 text-xs font-bold tracking-[0.12em]">{promo.code}</span>
                </span>
                <span className="hidden sm:inline">{promo.long}</span>
              </>
            )}
          </p>
          <div className="hidden shrink-0 sm:block"><ZonePicker compact onCopper areas={areas} pickup={pickup} /></div>
          <button type="button" onClick={dismissNotice} aria-label={tr(ui.common.close, locale)} className="grid h-11 w-11 shrink-0 place-items-center text-ivory/70 transition hover:text-ivory">
            <X className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      <header className={cn("sticky top-0 z-50 border-b border-primary/30 bg-ivory transition-shadow duration-300 dark:border-champagne/25 dark:bg-night", scrolled && "shadow-card")}>
        {/* Orquídeas de fondo, en rosa y casi transparentes, para vestir la barra sin quitar protagonismo al logo. */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
          <OrchidLegacy filled strokeWidth={1} className="absolute -top-8 left-[7.5rem] h-36 w-auto -rotate-[18deg] text-primary/[0.16] sm:left-[9.5rem] sm:h-44 xl:left-[calc(max(0px,(100vw-84rem)/2)+4.25rem)] dark:text-champagne/[0.12]" />
          <OrchidLegacy filled strokeWidth={1} className="absolute -bottom-16 left-[15rem] hidden xl:left-[calc(max(0px,(100vw-84rem)/2)+12rem)] h-32 w-auto rotate-[24deg] text-primary/[0.1] md:block dark:text-champagne/[0.08]" />
          <OrchidLegacy filled strokeWidth={1} className="absolute -bottom-12 -right-4 h-36 w-auto -rotate-[28deg] text-primary/[0.14] sm:h-40 dark:text-champagne/[0.1]" />
        </div>
        <div className={cn("relative mx-auto flex max-w-[84rem] items-center gap-1.5 px-3 transition-all min-[400px]:gap-3 min-[400px]:px-4 duration-300 sm:px-6 lg:px-6 2xl:px-8", scrolled ? "py-2" : "py-3.5")}>
          <button type="button" onClick={() => setOpen(true)} className="grid h-9 w-9 shrink-0 place-items-center text-ink transition hover:text-forest sm:h-11 sm:w-11 xl:hidden dark:text-ivory dark:hover:text-champagne" aria-label={tr(ui.common.menu, locale)} aria-expanded={open}>
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>

          <LocalLink href="/" data-gift-anchor className="group flex shrink-0 items-center" aria-label={`Yahi@rte ${tr(ui.nav.home, locale)}`}>
            <Logo variant="emblem" size={scrolled ? "sm" : "md"} priority imageClassName="transition-all duration-300 max-[359px]:h-14" />
          </LocalLink>

          <WalkingGift />

          <nav className="mx-auto hidden items-center gap-1 pl-14 xl:flex 2xl:pl-16" aria-label="Main">
            {visibleNav.map((item) => (
              <LocalLink
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={cn(
                  "nav-pill inline-flex min-h-10 items-center whitespace-nowrap px-2.5 py-2 text-[12px] font-semibold tracking-[0.02em] 2xl:px-3.5",
                  isActive(item.href)
                    ? "text-ivory"
                    : "text-ink/70 hover:text-ink dark:text-ivory/70 dark:hover:text-ivory"
                )}
              >
                {item.label}
              </LocalLink>
            ))}
          </nav>

          {/* Rama de orquídeas sacada del logo, en rosa translúcido, entre el menú y los iconos. */}
          <span aria-hidden className="rama-orquidea pointer-events-none mr-2 hidden h-16 w-28 shrink bg-primary/35 xl:block 2xl:mr-4 2xl:w-32 dark:bg-champagne/30" />

          <div className="ml-auto flex shrink-0 items-center gap-0.5 xl:ml-0">
            <button type="button" onClick={() => setSearchOpen((s) => !s)} className="grid h-9 w-9 place-items-center sm:h-11 sm:w-11 rounded-full text-ink/70 transition duration-200 hover:bg-clay/70 hover:text-primary hover:shadow-nav dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory" aria-label={tr(ui.common.search, locale)} aria-expanded={searchOpen}>
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            <LocalLink href="/cuenta" onClick={accountClick} aria-label={accountLabel}
              className={cn(
                "grid h-9 items-center rounded-full transition duration-200 sm:h-11",
                authenticated && accountName
                  ? "w-9 justify-center border border-line sm:w-11 bg-paper hover:border-primary/40 hover:bg-clay/70 hover:shadow-nav dark:border-ivory/20 dark:bg-ivory/10 2xl:w-auto 2xl:grid-cols-[2rem_minmax(0,auto)] 2xl:gap-2 2xl:px-1 2xl:pr-3"
                  : "w-9 justify-center sm:w-11 text-ink/70 hover:bg-clay/70 hover:text-primary hover:shadow-nav dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory"
              )}>
              {authenticated && accountName ? (
                <>
                  <span className="relative grid h-7 w-7 place-items-center rounded-full bg-primary text-xs sm:h-8 sm:w-8 font-bold text-ivory">
                    {accountInitial}
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 border-2 border-ivory bg-sage dark:border-night-soft" />
                  </span>
                  <span className="hidden max-w-[8.5rem] truncate text-xs font-semibold 2xl:inline">{accountName}</span>
                </>
              ) : (
                <User className="h-[18px] w-[18px]" />
              )}
            </LocalLink>
            <LocalLink href="/cuenta" onClick={accountClick} className="relative hidden h-11 w-11 place-items-center rounded-full text-ink/70 transition duration-200 hover:bg-clay/70 hover:text-primary hover:shadow-nav sm:grid dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory" aria-label={tr(ui.account.wishlist, locale)}>
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {mounted && wishlist.length > 0 && <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-mauve" />}
            </LocalLink>
            <button type="button" onClick={openCart} className="group relative ml-0.5 grid h-9 w-9 place-items-center rounded-full bg-primary sm:ml-1.5 sm:h-11 sm:w-11 text-ivory shadow-card transition duration-200 hover:bg-primary-dark hover:shadow-nav dark:bg-ivory dark:text-primary-dark dark:hover:bg-white" aria-label={tr(ui.nav.cart, locale)} aria-haspopup="dialog">
              <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.5} />
              {mounted && count > 0 && (
                <span key={count} className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] animate-bump place-items-center rounded-full bg-champagne px-1 text-xs font-bold text-plum ring-2 ring-ivory dark:ring-night">{count}</span>
              )}
            </button>
            <div className="ml-1 flex items-center gap-0.5 border-l border-line pl-1 sm:ml-1.5 sm:gap-1 sm:pl-2 dark:border-ivory/15 max-sm:[&>*]:h-9 max-sm:[&>*]:w-9">
              <ThemeToggle locale={locale} compact />
              <LanguageSwitcher locale={locale} compact />
            </div>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-ivory px-4 py-3 dark:border-ivory/10 dark:bg-night-soft">
            <form action={`/${locale}/catalogo`} className="mx-auto flex max-w-3xl items-center gap-2 border-b border-ink/20 pb-1">
              <Search className="h-4 w-4 text-muted" aria-hidden />
              <input name="q" autoFocus placeholder={tr(ui.common.searchPlaceholder, locale)} aria-label={tr(ui.common.search, locale)}
                className="w-full bg-transparent py-2 text-base text-ink placeholder:text-muted focus:outline-none focus:shadow-none dark:text-ivory" />
              <button type="submit" className="btn btn-primary min-h-9 px-4 py-2 text-xs">{tr(ui.common.search, locale)}</button>
            </form>
          </div>
        )}
      </header>

      <AnimatePresence>
        {open && (
          <m.div className="fixed inset-0 z-[60] xl:hidden" role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.14 } }}>
            <m.button type="button" aria-label={tr(ui.common.close, locale)} className="absolute inset-0 bg-plum/60" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            <m.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%", transition: { duration: 0.14, ease: "easeIn" } }} transition={{ type: "spring", stiffness: 420, damping: 38 }} className="absolute inset-0 flex w-full flex-col overflow-y-auto bg-ivory p-5 sm:p-8 dark:bg-night">
              <div className="flex items-center justify-between">
                <Logo variant="emblem" size="md" />
                <button type="button" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center text-ink transition hover:text-forest dark:text-ivory dark:hover:text-champagne" aria-label={tr(ui.common.close, locale)}>
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6 border-y border-line py-3 dark:border-ivory/10"><ZonePicker areas={areas} pickup={pickup} /></div>
              <nav className="mt-4 grid flex-1 content-start gap-x-8 sm:grid-cols-2" aria-label="Mobile">
                {visibleNav.map((item) => (
                  <LocalLink key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn("nav-pill my-0.5 flex min-h-12 items-center px-4 py-3 font-serif text-xl", isActive(item.href) ? "text-ivory" : "text-ink/80 hover:text-primary dark:text-ivory/80 dark:hover:text-ivory")}>
                    {item.label}
                  </LocalLink>
                ))}
                <LocalLink href="/regalo-ideal" onClick={() => setOpen(false)} className="nav-pill my-0.5 flex min-h-12 items-center px-4 py-3 font-serif text-xl text-primary dark:text-champagne">{tr(ui.nav.giftFinder, locale)}</LocalLink>
                <LocalLink href="/solicitar-evento" onClick={() => setOpen(false)} className="nav-pill my-0.5 flex min-h-12 items-center px-4 py-3 font-serif text-xl text-primary dark:text-champagne">{tr(ui.nav.event, locale)}</LocalLink>
                <LocalLink href="/cuenta" onClick={(event) => { setOpen(false); accountClick(event); }} className="nav-pill my-0.5 flex min-h-12 items-center gap-3 px-4 py-3 font-serif text-xl text-ink/80 dark:text-ivory/80">
                  {authenticated && accountName ? (
                    <>
                      <span className="relative grid h-9 w-9 shrink-0 place-items-center bg-mauve text-xs font-bold text-ivory">
                        {accountInitial}
                        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 border-2 border-ivory bg-sage dark:border-night-soft" />
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className="text-xs uppercase tracking-[0.2em] text-muted dark:text-ivory/55">{locale === "es" ? "Hola" : "Hi"}</span>
                        <span className="truncate font-semibold text-ink dark:text-ivory">{accountName}</span>
                      </span>
                    </>
                  ) : (
                    <span className="flex items-center gap-3">
                      <User className="h-4 w-4" />
                      {tr(ui.nav.account, locale)}
                    </span>
                  )}
                </LocalLink>
              </nav>
              <div className="mt-auto flex items-center justify-between border-t border-line pt-5 dark:border-ivory/10">
                <ThemeToggle locale={locale} />
                <LanguageSwitcher locale={locale} />
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
