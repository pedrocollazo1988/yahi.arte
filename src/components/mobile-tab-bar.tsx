"use client";

import { Grid2X2, Home, MessageCircle, ShoppingBag } from "lucide-react";
import { usePathname } from "next/navigation";
import { useStore } from "@/components/store-provider";
import { LocalLink } from "@/components/locale";
import { site } from "@/lib/site";
import { whatsappLink } from "@/lib/utils";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function MobileTabBar({ locale }: { locale: Locale }) {
  const pathname = usePathname() || `/${locale}`;
  const { count, mounted, openCart } = useStore();
  const clean = pathname.replace(/^\/(es|en)/, "") || "/";
  const isActive = (href: string) => (href === "/" ? clean === "/" : clean.startsWith(href));

  const item = "flex min-h-[44px] flex-1 flex-col items-center justify-center gap-1 text-[10px] font-medium tracking-wide transition";
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-ivory/95 pb-[env(safe-area-inset-bottom)] md:hidden dark:border-ivory/10 dark:bg-night/95"
      aria-label={locale === "es" ? "Acciones rápidas" : "Quick actions"}
    >
      <div className="mx-auto flex max-w-md items-stretch px-2">
        <LocalLink href="/" aria-current={isActive("/") ? "page" : undefined} className={cn(item, isActive("/") ? "text-forest dark:text-champagne" : "text-ink/60 dark:text-ivory/60")}>
          <Home className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          {tr(ui.nav.home, locale)}
        </LocalLink>
        <LocalLink href="/catalogo" aria-current={isActive("/catalogo") ? "page" : undefined} className={cn(item, isActive("/catalogo") ? "text-forest dark:text-champagne" : "text-ink/60 dark:text-ivory/60")}>
          <Grid2X2 className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          {tr(ui.nav.catalog, locale)}
        </LocalLink>
        <button type="button" onClick={openCart} className={cn(item, "relative text-ink/60 dark:text-ivory/60")} aria-label={tr(ui.nav.cart, locale)} aria-haspopup="dialog">
          <ShoppingBag className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          {tr(ui.nav.cart, locale)}
          {mounted && count > 0 && (
            <span className="absolute right-[22%] top-1 grid h-4 min-w-4 place-items-center rounded-full bg-champagne px-1 text-[9px] font-bold text-forest-deep">{count}</span>
          )}
        </button>
        <a
          href={whatsappLink(locale === "es" ? "Hola Yahi@rte, quiero información sobre un regalo." : "Hi Yahi@rte, I'd like information about a gift.")}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(item, "text-forest dark:text-champagne")}
          aria-label={`WhatsApp ${site.name}`}
        >
          <MessageCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden />
          WhatsApp
        </a>
      </div>
    </nav>
  );
}
