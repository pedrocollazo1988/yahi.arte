"use client";

import { AnimatePresence, m } from "framer-motion";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useStore } from "@/components/store-provider";
import { useCustomer } from "@/components/customer-provider";
import { useLocale, LocalLink } from "@/components/locale";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSwitcher } from "@/components/language-switcher";
import { ZonePicker } from "@/components/zone-picker";
import { ui, tr } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function Header({ hidden = [] }: { hidden?: string[] }) {
  const locale = useLocale();
  const pathname = usePathname() || `/${locale}`;
  const { count, wishlist, mounted, openCart } = useStore();
  const { authenticated, email, name } = useCustomer();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const accountName = (name?.trim() || email?.split("@")[0] || "").trim();
  const accountInitial = accountName.slice(0, 1).toUpperCase();
  const accountLabel = authenticated && accountName
    ? locale === "es" ? `Cuenta de ${accountName}` : `${accountName}'s account`
    : tr(ui.nav.account, locale);

  useEffect(() => { setOpen(false); setSearchOpen(false); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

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
      <div className={cn("overflow-hidden bg-ink text-ivory transition-[max-height,opacity] duration-500 ease-out", scrolled ? "max-h-0 opacity-0" : "max-h-14 opacity-100")}>
        <div className="mx-auto flex min-h-9 max-w-7xl items-center justify-between gap-3 px-4 py-2 text-[12px] sm:px-6 lg:px-8">
          <p className="min-w-0 flex-1 truncate font-medium tracking-[0.01em]">
            <span className="sm:hidden">{locale === "es" ? "5% con el código HOLA5" : "5% off with code HOLA5"}</span>
            <span className="hidden sm:inline">{tr(ui.home.firstPurchase, locale)}</span>
          </p>
          <div className="shrink-0"><ZonePicker compact onCopper /></div>
        </div>
      </div>

      <header className={cn("sticky top-0 z-50 border-b bg-ivory/90 backdrop-blur-xl transition-all duration-500 after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-gradient-to-r after:from-transparent after:via-champagne/60 after:to-transparent after:content-[''] dark:bg-night/90", scrolled ? "border-line/70 shadow-[0_10px_30px_-24px_rgba(36,26,38,.45)] dark:border-ivory/10" : "border-line/90 dark:border-ivory/10")}>
        <div className={cn("mx-auto flex max-w-7xl items-center gap-3 px-4 transition-all duration-500 sm:px-6 lg:px-8", scrolled ? "py-1.5" : "py-3")}>
          <button type="button" onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-orchid-soft/60 xl:hidden dark:text-ivory dark:hover:bg-ivory/10" aria-label={tr(ui.common.menu, locale)} aria-expanded={open}>
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>

          <LocalLink href="/" className="group relative flex shrink-0 items-center gap-2" aria-label={`Yahi@rte ${tr(ui.nav.home, locale)}`}>
            <span className="absolute inset-0 -z-10 rounded-full bg-champagne/25 blur-xl transition group-hover:bg-champagne/40" aria-hidden />
            <span className="grid place-items-center rounded-full bg-gradient-to-br from-white via-ivory to-champagne/25 p-1 shadow-soft ring-1 ring-champagne/35 transition group-hover:ring-orchid/35 dark:from-white/10 dark:via-night-soft dark:to-champagne/10">
              <Logo size="lg" className={cn("transition-all duration-500 group-hover:scale-[1.03]", scrolled ? "h-10 lg:h-11" : "h-12 lg:h-14")} />
            </span>
          </LocalLink>

          <nav className="ml-2 hidden min-w-0 items-center gap-0.5 rounded-full border border-line/70 bg-paper/55 p-1 shadow-[inset_0_1px_0_rgba(255,255,255,.5)] backdrop-blur xl:flex dark:border-ivory/10 dark:bg-ivory/[0.04] dark:shadow-none" aria-label="Main">
            {visibleNav.map((item) => (
              <LocalLink key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}
                className={cn("whitespace-nowrap rounded-full px-2 py-2 text-[11.5px] font-medium tracking-[0.01em] transition duration-300 2xl:px-3", isActive(item.href) ? "bg-ink text-ivory shadow-[0_8px_18px_-12px_rgba(36,26,38,.65)] dark:bg-ivory dark:text-ink" : "text-ink/65 hover:bg-ivory hover:text-ink dark:text-ivory/65 dark:hover:bg-ivory/10 dark:hover:text-ivory")}>
                {item.label}
              </LocalLink>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-0.5">
            <button type="button" onClick={() => setSearchOpen((s) => !s)} className="grid h-11 w-11 place-items-center rounded-full text-ink/70 transition hover:bg-orchid-soft/60 hover:text-orchid dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory" aria-label={tr(ui.common.search, locale)} aria-expanded={searchOpen}>
              <Search className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </button>
            <LocalLink href="/cuenta" aria-label={accountLabel}
              className={cn(
                "hidden h-11 items-center rounded-full transition sm:grid",
                authenticated && accountName
                  ? "w-11 justify-center border border-orchid/30 bg-orchid-soft/40 text-ink hover:border-orchid/60 dark:border-ivory/20 dark:bg-ivory/10 dark:text-ivory 2xl:w-auto 2xl:grid-cols-[2rem_minmax(0,auto)] 2xl:gap-2 2xl:px-1 2xl:pr-3"
                  : "w-11 justify-center text-ink/70 hover:bg-orchid-soft/60 hover:text-orchid dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory"
              )}>
              {authenticated && accountName ? (
                <>
                  <span className="relative grid h-8 w-8 place-items-center rounded-full bg-orchid text-xs font-bold text-ivory">
                    {accountInitial}
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-ivory bg-sage dark:border-night-soft" />
                  </span>
                  <span className="hidden max-w-[8.5rem] truncate text-xs font-semibold 2xl:inline">{accountName}</span>
                </>
              ) : (
                <User className="h-[18px] w-[18px]" />
              )}
            </LocalLink>
            <LocalLink href="/cuenta" className="relative hidden h-11 w-11 place-items-center rounded-full text-ink/70 transition hover:bg-orchid-soft/60 hover:text-orchid sm:grid dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory" aria-label={tr(ui.account.wishlist, locale)}>
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {mounted && wishlist.length > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-orchid" />}
            </LocalLink>
            <button type="button" onClick={openCart} className="group relative ml-1 grid h-11 w-11 place-items-center rounded-full bg-ink text-ivory shadow-[0_10px_24px_-16px_rgba(36,26,38,.85)] ring-1 ring-ink/10 transition duration-300 hover:-translate-y-0.5 hover:bg-orchid dark:bg-ivory dark:text-ink dark:ring-ivory/20 dark:hover:bg-champagne" aria-label={tr(ui.nav.cart, locale)} aria-haspopup="dialog">
              <ShoppingBag className="h-[19px] w-[19px] transition duration-300 group-hover:-rotate-6" strokeWidth={1.6} />
              <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-inset ring-white/15 dark:ring-ink/10" aria-hidden />
              {mounted && count > 0 && (
                <span key={count} className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] animate-bump place-items-center rounded-full bg-champagne px-1 text-[10px] font-bold text-ink ring-2 ring-ivory dark:ring-night">{count}</span>
              )}
            </button>
            <div className="ml-1 flex items-center gap-0.5 md:hidden">
              <ThemeToggle locale={locale} compact />
              <LanguageSwitcher locale={locale} compact />
            </div>
            <div className="ml-1 hidden items-center gap-1 md:flex">
              <ThemeToggle locale={locale} />
              <LanguageSwitcher locale={locale} />
            </div>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-line bg-ivory px-4 py-3 dark:border-ivory/10 dark:bg-night-soft">
            <form action={`/${locale}/catalogo`} className="mx-auto flex max-w-3xl items-center gap-2">
              <Search className="h-4 w-4 text-muted" aria-hidden />
              <input name="q" autoFocus placeholder={tr(ui.common.searchPlaceholder, locale)} aria-label={tr(ui.common.search, locale)}
                className="w-full bg-transparent py-2 text-base text-ink placeholder:text-muted focus:outline-none dark:text-ivory" />
              <button type="submit" className="rounded-full bg-orchid px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-orchid-hover">{tr(ui.common.search, locale)}</button>
            </form>
          </div>
        )}
      </header>

      <AnimatePresence>
      {open && (
        <m.div className="fixed inset-0 z-[60] xl:hidden" role="dialog" aria-modal="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <m.button type="button" aria-label={tr(ui.common.close, locale)} className="absolute inset-0 bg-ink/55 backdrop-blur-sm" onClick={() => setOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <m.div initial={{ x: "-100%" }} animate={{ x: 0 }} exit={{ x: "-100%" }} transition={{ type: "spring", stiffness: 330, damping: 34 }} className="absolute inset-0 flex w-full flex-col overflow-y-auto bg-ivory p-5 shadow-soft sm:p-8 dark:bg-night">
            <div className="flex items-center justify-between">
              <Logo size="lg" className="h-14" />
              <button type="button" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-orchid-soft/60 dark:text-ivory dark:hover:bg-ivory/10" aria-label={tr(ui.common.close, locale)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6"><ZonePicker /></div>
            <nav className="mt-6 grid flex-1 content-start gap-x-8 sm:grid-cols-2" aria-label="Mobile">
              {visibleNav.map((item) => (
                <LocalLink key={item.href} href={item.href} onClick={() => setOpen(false)} aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn("flex min-h-11 items-center border-b border-line/80 py-3 font-serif text-xl transition dark:border-ivory/10", isActive(item.href) ? "text-orchid" : "text-ink/80 hover:text-orchid dark:text-ivory/80 dark:hover:text-champagne")}>
                  {item.label}
                </LocalLink>
              ))}
              <LocalLink href="/regalo-ideal" onClick={() => setOpen(false)} className="flex min-h-11 items-center border-b border-line/80 py-3 font-serif text-xl text-orchid dark:border-ivory/10 dark:text-champagne">{tr(ui.nav.giftFinder, locale)}</LocalLink>
              <LocalLink href="/solicitar-evento" onClick={() => setOpen(false)} className="flex min-h-11 items-center border-b border-line/80 py-3 font-serif text-xl text-orchid dark:border-ivory/10 dark:text-champagne">{tr(ui.nav.event, locale)}</LocalLink>
              <LocalLink href="/cuenta" onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-3 border-b border-line/80 py-3 font-serif text-xl text-ink/80 dark:border-ivory/10 dark:text-ivory/80">
                {authenticated && accountName ? (
                  <>
                    <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-orchid text-xs font-bold text-ivory">
                      {accountInitial}
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-ivory bg-sage dark:border-night-soft" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-muted dark:text-ivory/55">{locale === "es" ? "Hola" : "Hi"}</span>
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
            <div className="mt-auto flex items-center justify-between pt-6">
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
