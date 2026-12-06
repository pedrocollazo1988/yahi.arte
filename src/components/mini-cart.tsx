"use client";

import { AnimatePresence, m } from "framer-motion";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useStore } from "@/components/store-provider";
import { LocalLink } from "@/components/locale";
import { ui, tr, type Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/utils";

export function MiniCart({ locale }: { locale: Locale }) {
  const { cart, cartOpen, closeCart, setQty, remove, subtotal, count } = useStore();

  useEffect(() => {
    if (!cartOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") closeCart(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [cartOpen, closeCart]);

  return (
    <AnimatePresence>
      {cartOpen && (
        <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-label={tr(ui.cart.title, locale)}>
          <m.button
            type="button"
            aria-label={tr(ui.common.close, locale)}
            className="absolute inset-0 bg-ink/45 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
          />
          <m.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 34 }}
            className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-ivory shadow-2xl dark:bg-night"
          >
            <header className="flex items-center justify-between border-b border-line px-5 py-4 dark:border-ivory/10">
              <div>
                <p className="eyebrow text-orchid dark:text-champagne">{locale === "es" ? "Tu selección" : "Your selection"}</p>
                <h2 className="mt-1 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.cart.title, locale)} <span className="text-sm text-muted">({count})</span></h2>
              </div>
              <button type="button" onClick={closeCart} className="grid h-11 w-11 place-items-center rounded-full text-ink/60 transition hover:bg-blush hover:text-ink dark:text-ivory/60 dark:hover:bg-ivory/10 dark:hover:text-ivory" aria-label={tr(ui.common.close, locale)}>
                <X className="h-5 w-5" />
              </button>
            </header>

            <div className="flex-1 overflow-y-auto px-5 py-4" data-lenis-prevent>
              {cart.length === 0 ? (
                <div className="grid h-full place-items-center text-center">
                  <div>
                    <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-orchid/10 text-orchid dark:bg-champagne/10 dark:text-champagne"><ShoppingBag className="h-7 w-7" /></span>
                    <p className="mt-4 font-serif text-xl text-ink dark:text-ivory">{tr(ui.cart.empty, locale)}</p>
                    <LocalLink href="/catalogo" onClick={closeCart} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-orchid px-5 py-2.5 text-sm font-semibold text-ivory dark:bg-ivory dark:text-ink">{tr(ui.cart.continueShopping, locale)}</LocalLink>
                  </div>
                </div>
              ) : (
                <ul className="space-y-3">
                  {cart.map((item) => (
                    <m.li key={item.key} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 rounded-2xl border border-line/80 bg-paper p-3 dark:border-ivory/10 dark:bg-night-raised">
                      <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-blush font-serif text-xl text-orchid dark:bg-ivory/10 dark:text-champagne">{item.name.charAt(0)}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-lg leading-tight text-ink dark:text-ivory">{item.name}</p>
                        {item.tier && <p className="text-[10px] uppercase tracking-wide text-orchid dark:text-champagne">{item.tier}</p>}
                        <div className="mt-2 flex items-center justify-between gap-2">
                          <div className="inline-flex items-center rounded-full border border-line dark:border-ivory/15">
                            <button type="button" onClick={() => setQty(item.key, item.qty - 1)} className="grid h-8 w-8 place-items-center" aria-label={tr(ui.common.remove, locale)}><Minus className="h-3 w-3" /></button>
                            <span className="w-6 text-center text-xs font-semibold text-ink dark:text-ivory">{item.qty}</span>
                            <button type="button" onClick={() => setQty(item.key, item.qty + 1)} className="grid h-8 w-8 place-items-center" aria-label={tr(ui.common.addToCart, locale)}><Plus className="h-3 w-3" /></button>
                          </div>
                          <span className="text-sm font-semibold tabular-nums text-ink dark:text-ivory">{formatPrice(item.price * item.qty)}</span>
                        </div>
                      </div>
                      <button type="button" onClick={() => remove(item.key)} className="self-start text-muted transition hover:text-coral" aria-label={tr(ui.common.remove, locale)}><Trash2 className="h-4 w-4" /></button>
                    </m.li>
                  ))}
                </ul>
              )}
            </div>

            {cart.length > 0 && (
              <footer className="border-t border-line bg-paper px-5 py-5 dark:border-ivory/10 dark:bg-night-soft">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-muted dark:text-ivory/60">{tr(ui.common.subtotal, locale)}</span>
                  <span className="font-serif text-2xl text-ink dark:text-ivory">{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-1 text-[11px] text-muted dark:text-ivory/45">{locale === "es" ? "Envío calculado en el checkout." : "Shipping calculated at checkout."}</p>
                <div className="mt-4 grid gap-2">
                  <LocalLink href="/checkout" onClick={closeCart} className="flex min-h-11 items-center justify-center gap-2 rounded-full bg-orchid px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-orchid-hover dark:bg-ivory dark:text-ink dark:hover:bg-blush">
                    {tr(ui.cart.checkout, locale)} <ArrowRight className="h-4 w-4" />
                  </LocalLink>
                  <LocalLink href="/carrito" onClick={closeCart} className="flex min-h-11 items-center justify-center rounded-full border border-line px-5 py-2.5 text-sm font-medium text-ink transition hover:border-orchid dark:border-ivory/20 dark:text-ivory">
                    {locale === "es" ? "Ver carrito" : "View cart"}
                  </LocalLink>
                </div>
              </footer>
            )}
          </m.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
