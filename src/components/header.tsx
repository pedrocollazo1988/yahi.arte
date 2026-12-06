"use client";

import Image from "next/image";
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
      <div className="min-h-9 bg-ink text-ivory">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-[12px] sm:px-6 lg:px-8">
          <p className="min-w-0 flex-1 truncate font-medium tracking-[0.01em]">
            <span className="sm:hidden">{locale === "es" ? "5% con el código HOLA5" : "5% off with code HOLA5"}</span>
            <span className="hidden sm:inline">{tr(ui.home.firstPurchase, locale)}</span>
          </p>
          <div className="shrink-0"><ZonePicker compact onCopper /></div>
        </div>
      </div>

      <header className="sticky top-0 z-50 border-b border-line/90 bg-ivory/90 backdrop-blur-xl after:absolute after:inset-x-0 after:-bottom-px after:h-px after:bg-gradient-to-r after:from-transparent after:via-champagne/60 after:to-transparent after:content-[''] dark:border-ivory/10 dark:bg-night/90">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <button type="button" onClick={() => setOpen(true)} className="grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-orchid-soft/60 xl:hidden dark:text-ivory dark:hover:bg-ivory/10" aria-label={tr(ui.common.menu, locale)}>
            <Menu className="h-5 w-5" strokeWidth={1.5} />
          </button>

          <LocalLink href="/" className="group relative flex shrink-0 items-center gap-2" aria-label={`Yahi@rte ${tr(ui.nav.home, locale)}`}>
            <span className="absolute inset-0 -z-10 rounded-full bg-champagne/25 blur-xl transition group-hover:bg-champagne/40" aria-hidden />
            <span className="grid place-items-center rounded-full bg-gradient-to-br from-white via-ivory to-champagne/25 p-1 shadow-soft ring-1 ring-champagne/35 transition group-hover:ring-orchid/35 dark:from-white/10 dark:via-night-soft dark:to-champagne/10">
              <Logo size="lg" className="h-20 transition duration-300 group-hover:scale-[1.03] lg:h-24" />
            </span>
            <Image src="/logo-wordmark.png" alt="" aria-hidden width={1600} height={500} className="hidden h-8 w-auto 2xl:block dark:hidden" />
            <Image src="/logo-wordmark-cream.png" alt="" aria-hidden width={1600} height={500} className="hidden h-8 w-auto dark:2xl:block" />
          </LocalLink>
          <div className="hidden shrink-0 border-l border-line/80 pl-4 2xl:block dark:border-ivory/10">
            <p className="font-script text-lg leading-none text-orchid dark:text-champagne">{locale === "es" ? "Detalles con alma" : "Details with soul"}</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.24em] text-muted dark:text-ivory/45">{locale === "es" ? "Regalos · Eventos" : "Gifts · Events"}</p>
          </div>

          <nav className="ml-3 hidden min-w-0 items-center gap-0.5 xl:flex" aria-label="Main">
            {visibleNav.map((item) => (
              <LocalLink key={item.href} href={item.href} aria-current={isActive(item.href) ? "page" : undefined}
                className={cn("group relative whitespace-nowrap rounded-full px-3 py-2.5 text-[13px] 2xl:px-3.5 font-medium tracking-[0.01em] transition", isActive(item.href) ? "bg-orchid-soft/45 text-orchid dark:bg-ivory/10 dark:text-ivory" : "text-ink/65 hover:bg-orchid-soft/30 hover:text-ink dark:text-ivory/65 dark:hover:bg-ivory/5 dark:hover:text-ivory")}>
                {item.label}
                <span className={cn("absolute inset-x-3 bottom-1 h-px origin-left bg-orchid transition-transform duration-200 dark:bg-champagne", isActive(item.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100")} />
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
                  ? "w-11 justify-center border border-orchid/30 bg-orchid-soft/40 text-ink hover:border-orchid/60 dark:border-ivory/20 dark:bg-ivory/10 dark:text-ivory lg:w-auto lg:grid-cols-[2rem_minmax(0,auto)] lg:gap-2 lg:px-1 lg:pr-3"
                  : "w-11 justify-center text-ink/70 hover:bg-orchid-soft/60 hover:text-orchid dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory"
              )}>
              {authenticated && accountName ? (
                <>
                  <span className="relative grid h-8 w-8 place-items-center rounded-full bg-orchid text-xs font-bold text-ivory">
                    {accountInitial}
                    <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-ivory bg-sage dark:border-night-soft" />
                  </span>
                  <span className="hidden max-w-[8.5rem] truncate text-xs font-semibold lg:inline">{accountName}</span>
                </>
              ) : (
                <User className="h-[18px] w-[18px]" />
              )}
            </LocalLink>
            <LocalLink href="/cuenta" className="relative hidden h-11 w-11 place-items-center rounded-full text-ink/70 transition hover:bg-orchid-soft/60 hover:text-orchid sm:grid dark:text-ivory/70 dark:hover:bg-ivory/10 dark:hover:text-ivory" aria-label={tr(ui.account.wishlist, locale)}>
              <Heart className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {mounted && wishlist.length > 0 && <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-orchid" />}
            </LocalLink>
            <LocalLink href="/carrito" className="relative grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-orchid-soft/60 dark:text-ivory dark:hover:bg-ivory/10" aria-label={tr(ui.nav.cart, locale)}>
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.5} />
              {mounted && count > 0 && (
                <span key={count} className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 animate-bump place-items-center rounded-full bg-orchid px-1 text-[10px] font-bold text-ivory">{count}</span>
              )}
            </LocalLink>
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

      {open && (
        <div className="fixed inset-0 z-[60] xl:hidden" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-ink/55 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute inset-0 flex w-full flex-col overflow-y-auto bg-ivory p-5 shadow-soft sm:p-8 dark:bg-night">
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
          </div>
        </div>
      )}
    </>
  );
}
