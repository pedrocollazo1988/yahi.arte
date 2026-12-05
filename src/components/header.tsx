"use client";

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
  const { count, wishlist, mounted } = useStore();
  const { authenticated, email, name } = useCustomer();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const accountName = (name?.trim() || email?.split("@")[0] || "").trim();
  const accountInitial = accountName.slice(0, 1).toUpperCase();
  const accountLabel = authenticated && accountName
    ? locale === "es" ? `Cuenta de ${accountName}` : `${accountName}'s account`
    : tr(ui.nav.account, locale);

  useEffect(() => { setOpen(false); setSearchOpen(false); }, [pathname]);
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
      <div className="bg-gradient-to-r from-copper-deep via-copper to-[#D81B60] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <p className="truncate font-medium">{tr(ui.home.firstPurchase, locale)}</p>
          <div className="hidden sm:block"><ZonePicker compact onCopper /></div>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-ink/10 bg-ivory/90 backdrop-blur-md after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-copper after:content-[''] dark:border-white/10 dark:bg-[#121212]/90">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <button type="button" onClick={() => setOpen(true)} className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-copper/10 lg:hidden dark:text-white dark:hover:bg-white/10" aria-label={tr(ui.common.menu, locale)}>
            <Menu className="h-5 w-5" />
          </button>

          <LocalLink href="/" className="shrink-0" aria-label={`Yahi@rte ${tr(ui.nav.home, locale)}`}>
            <Logo size="lg" />
          </LocalLink>

          <nav className="ml-4 hidden items-center gap-1 lg:flex" aria-label="Main">
            {visibleNav.map((item) => (
              <LocalLink key={item.href} href={item.href}
                className={cn("whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-medium transition", isActive(item.href) ? "bg-copper/10 text-ink dark:bg-none dark:bg-white/10 dark:text-white" : "text-ink/70 hover:text-copper dark:text-white/60 dark:hover:text-copper")}>
                {item.label}
              </LocalLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1">
            <button type="button" onClick={() => setSearchOpen((s) => !s)} className="grid h-10 w-10 place-items-center rounded-full text-ink/70 hover:bg-copper/10 hover:text-copper dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white" aria-label={tr(ui.common.search, locale)} aria-expanded={searchOpen}>
              <Search className="h-[18px] w-[18px]" />
            </button>
            <LocalLink href="/cuenta" aria-label={accountLabel}
              className={cn(
                "grid h-10 items-center rounded-full transition",
                authenticated && accountName
                  ? "w-10 justify-center border border-copper/30 bg-copper/10 text-ink hover:border-copper/60 dark:border-copper/40 dark:bg-copper/15 dark:text-white lg:w-auto lg:grid-cols-[2rem_minmax(0,auto)] lg:gap-2 lg:px-1 lg:pr-3"
                  : "w-10 justify-center text-ink/70 hover:bg-copper/10 hover:text-copper dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white"
              )}>
              {authenticated && accountName ? (
                <>
                  <span className="relative grid h-8 w-8 place-items-center rounded-full bg-copper-solid text-xs font-bold text-white">
                    {accountInitial}
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-ivory bg-emerald-500 dark:border-[#121212]" />
                  </span>
                  <span className="hidden max-w-[8.5rem] truncate text-xs font-semibold lg:inline">{accountName}</span>
                </>
              ) : (
                <User className="h-[18px] w-[18px]" />
              )}
            </LocalLink>
            <LocalLink href="/cuenta" className="relative hidden h-10 w-10 place-items-center rounded-full text-ink/70 hover:bg-copper/10 hover:text-copper sm:grid dark:text-white/70 dark:hover:bg-white/10 dark:hover:text-white" aria-label={tr(ui.account.wishlist, locale)}>
              <Heart className="h-[18px] w-[18px]" />
              {mounted && wishlist.length > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-copper-dark" />}
            </LocalLink>
            <LocalLink href="/carrito" className="relative grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-copper/10 dark:text-white dark:hover:bg-white/10" aria-label={tr(ui.nav.cart, locale)}>
              <ShoppingBag className="h-[18px] w-[18px]" />
              {mounted && count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-copper-solid px-1 text-[10px] font-bold text-white">{count}</span>
              )}
            </LocalLink>
            <div className="ml-1 hidden items-center gap-1 md:flex">
              <ThemeToggle locale={locale} />
              <LanguageSwitcher locale={locale} />
            </div>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-ink/10 bg-ivory px-4 py-3 dark:border-white/10 dark:bg-[#121212]">
            <form action={`/${locale}/catalogo`} className="mx-auto flex max-w-3xl items-center gap-2">
              <Search className="h-4 w-4 text-muted" aria-hidden />
              <input name="q" autoFocus placeholder={tr(ui.common.searchPlaceholder, locale)} aria-label={tr(ui.common.search, locale)}
                className="w-full bg-transparent py-2 text-sm text-ink placeholder:text-muted focus:outline-none dark:text-white" />
              <button type="submit" className="rounded-full bg-copper-solid px-4 py-2 text-xs font-semibold text-white">{tr(ui.common.search, locale)}</button>
            </form>
          </div>
        )}
      </header>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col overflow-y-auto bg-ivory p-5 shadow-soft dark:bg-[#141414]">
            <div className="flex items-center justify-between">
              <Logo size="md" />
              <button type="button" onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-copper/10 dark:text-white dark:hover:bg-white/10" aria-label={tr(ui.common.close, locale)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-6"><ZonePicker /></div>
            <nav className="mt-4 flex flex-col divide-y divide-ink/5 dark:divide-white/5" aria-label="Mobile">
              {visibleNav.map((item) => (
                <LocalLink key={item.href} href={item.href} onClick={() => setOpen(false)}
                  className={cn("py-3.5 text-base", isActive(item.href) ? "font-semibold text-ink dark:text-white" : "text-ink/70 dark:text-white/70")}>
                  {item.label}
                </LocalLink>
              ))}
              <LocalLink href="/regalo-ideal" onClick={() => setOpen(false)} className="py-3.5 text-base text-copper">{tr(ui.nav.giftFinder, locale)}</LocalLink>
              <LocalLink href="/solicitar-evento" onClick={() => setOpen(false)} className="py-3.5 text-base text-copper">{tr(ui.nav.event, locale)}</LocalLink>
              <LocalLink href="/cuenta" onClick={() => setOpen(false)} className="flex items-center gap-3 py-3.5 text-base text-ink/70 dark:text-white/70">
                {authenticated && accountName ? (
                  <>
                    <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-copper-solid text-xs font-bold text-white">
                      {accountInitial}
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-ivory bg-emerald-500 dark:border-[#141414]" />
                    </span>
                    <span className="flex min-w-0 flex-col">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-muted">{locale === "es" ? "Hola" : "Hi"}</span>
                      <span className="truncate font-semibold text-ink dark:text-white">{accountName}</span>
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
          </div>
        </div>
      )}
    </>
  );
}
