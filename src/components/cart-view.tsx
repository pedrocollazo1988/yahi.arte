"use client";

import { Minus, Plus, Tag, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useStore } from "@/components/store-provider";
import { LocalLink } from "@/components/locale";
import { ButtonLink } from "@/components/ui";
import { Orchid } from "@/components/artwork";
import { CheckoutSteps } from "@/components/checkout-steps";
import { ui, tr, type Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/utils";
import { COUPON_KEY, useCartQuote } from "@/components/use-cart-quote";

export function CartView({ locale }: { locale: Locale }) {
  const { cart, setQty, remove, clear, subtotal, mounted, cartExpiresAt } = useStore();
  const [coupon, setCoupon] = useState("");
  const [appliedCode, setAppliedCode] = useState("");

  useEffect(() => {
    const saved = window.localStorage.getItem(COUPON_KEY) ?? "";
    setCoupon(saved);
    setAppliedCode(saved);
  }, []);

  const { quote, loading } = useCartQuote(cart, { locale, coupon: appliedCode || undefined, enabled: mounted && cart.length > 0 });
  const couponState = quote?.coupon ?? null;
  const discount = quote?.discount ?? 0;
  const shippingLabel = quote?.delivery.pickup
    ? (locale === "es" ? "Gratis si recoges en el local" : "Free with store pickup")
    : null;
  const cheapest = quote?.delivery.zones[0];
  const issues = new Map((quote?.issues ?? []).map((issue) => [issue.key, issue]));
  const total = quote ? Math.max(0, quote.subtotal - quote.discount) : subtotal;

  function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const code = coupon.trim().toUpperCase();
    setAppliedCode(code);
    if (code) window.localStorage.setItem(COUPON_KEY, code);
    else window.localStorage.removeItem(COUPON_KEY);
  }

  useEffect(() => {
    if (couponState && !couponState.ok) window.localStorage.removeItem(COUPON_KEY);
  }, [couponState]);

  if (!mounted) {
    return (
      <div className="space-y-3" aria-hidden>
        <div className="h-6 w-40 animate-pulse bg-sand dark:bg-ivory/10" />
        <div className="h-24 w-full animate-pulse bg-sand dark:bg-ivory/10" />
        <div className="h-24 w-full animate-pulse bg-sand dark:bg-ivory/10" />
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-md rounded-card border border-line bg-paper px-6 py-16 text-center shadow-card dark:border-ivory/10 dark:bg-night-raised">
        <Orchid className="mx-auto h-20 w-auto text-mauve/25" strokeWidth={1} />
        <h2 className="mt-6 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.cart.empty, locale)}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{tr(ui.cart.emptyText, locale)}</p>
        <ButtonLink href="/catalogo" className="mt-6">{tr(ui.cart.continueShopping, locale)}</ButtonLink>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 border-b border-line pb-6 dark:border-ivory/10">
        <CheckoutSteps locale={locale} current={0} />
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px] lg:gap-12">
        <div>
          <div className="divide-y divide-line border-y border-line dark:divide-ivory/10 dark:border-ivory/10">
            {cart.map((item) => (
              <div key={item.key} className="flex gap-4 py-5">
                <div className="grid h-20 w-20 shrink-0 place-items-center rounded-field border border-line bg-sand font-serif text-2xl text-primary dark:border-ivory/10 dark:bg-night-raised dark:text-champagne">{item.name.charAt(0)}</div>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg leading-snug text-ink dark:text-ivory">{item.name}</p>
                  {item.tier && <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-mauve-deep dark:text-champagne">{item.tier}</p>}
                  {item.note && <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-muted dark:text-ivory/50">{item.note}</p>}
                  {issues.get(item.key) && (
                    <p role="alert" className="mt-1 text-[11px] font-semibold text-error">
                      {issues.get(item.key)?.type === "unavailable"
                        ? (locale === "es" ? "Ya no está disponible. Quítalo para continuar." : "No longer available. Remove it to continue.")
                        : (locale === "es" ? `Solo quedan ${issues.get(item.key)?.available}. Ajusta la cantidad.` : `Only ${issues.get(item.key)?.available} left. Adjust the quantity.`)}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="inline-flex items-center rounded-pill border border-line dark:border-ivory/15">
                      <button type="button" onClick={() => setQty(item.key, item.qty - 1)} className="grid h-9 w-9 place-items-center text-ink/70 transition hover:bg-sage-soft dark:text-ivory/70 dark:hover:bg-ivory/10" aria-label={tr(ui.common.remove, locale)}><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-8 text-center text-sm font-semibold tabular-nums text-ink dark:text-ivory">{item.qty}</span>
                      <button type="button" onClick={() => setQty(item.key, item.qty + 1)} className="grid h-9 w-9 place-items-center text-ink/70 transition hover:bg-sage-soft dark:text-ivory/70 dark:hover:bg-ivory/10" aria-label={tr(ui.common.addToCart, locale)}><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <span className="font-serif text-lg tabular-nums text-ink dark:text-ivory">{formatPrice(item.price * item.qty)}</span>
                  </div>
                </div>
                <button type="button" onClick={() => remove(item.key)} className="self-start p-1 text-muted transition hover:text-error dark:text-ivory/45" aria-label={tr(ui.common.remove, locale)}><Trash2 className="h-4 w-4" strokeWidth={1.5} /></button>
              </div>
            ))}
          </div>
          <div className="mt-4 flex items-center justify-between gap-4">
            <LocalLink href="/catalogo" className="text-xs text-muted underline-offset-4 transition hover:text-mauve-deep hover:underline dark:text-ivory/55">{tr(ui.cart.continueShopping, locale)}</LocalLink>
            <button type="button" onClick={clear} className="text-xs text-muted underline-offset-4 transition hover:text-error hover:underline dark:text-ivory/55">{tr(ui.common.clear, locale)}</button>
          </div>
        </div>

        <aside className="h-fit rounded-card border border-line bg-paper p-6 shadow-card lg:sticky lg:top-24 dark:border-ivory/10 dark:bg-night-raised">
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.cart.title, locale)}</h2>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-ink/70 dark:text-ivory/60"><dt>{tr(ui.common.subtotal, locale)}</dt><dd className="tabular-nums">{formatPrice(quote?.subtotal ?? subtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-success dark:text-success-soft"><dt>{tr(ui.common.coupon, locale)} {couponState?.code}</dt><dd className="tabular-nums">-{formatPrice(discount)}</dd></div>}
            <div className="flex justify-between gap-3 text-ink/70 dark:text-ivory/60">
              <dt>{tr(ui.common.shipping, locale)}</dt>
              <dd className="text-right text-xs">{shippingLabel ?? "—"}{cheapest && <span className="block">{locale === "es" ? `Envío en ${cheapest.municipality}: ${formatPrice(cheapest.fee)}` : `Delivery in ${cheapest.municipality}: ${formatPrice(cheapest.fee)}`}</span>}</dd>
            </div>
            <div className="flex items-baseline justify-between border-t border-line pt-3 font-semibold text-ink dark:border-ivory/10 dark:text-ivory"><dt>{locale === "es" ? "Total sin envío" : "Total before shipping"}</dt><dd className="font-serif text-2xl tabular-nums">{loading && !quote ? "…" : formatPrice(total)}</dd></div>
          </dl>
          <form onSubmit={applyCoupon} className="mt-5 flex gap-2">
            <label className="sr-only" htmlFor="coupon">{tr(ui.common.coupon, locale)}</label>
            <div className="flex flex-1 items-center gap-2 rounded-pill border border-line px-3 transition focus-within:border-primary dark:border-ivory/15">
              <Tag className="h-3.5 w-3.5 text-champagne-deep" strokeWidth={1.5} />
              <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder={tr(ui.common.couponPlaceholder, locale)} className="w-full bg-transparent py-2.5 text-xs text-ink outline-none dark:text-ivory" />
            </div>
            <button type="submit" className="min-h-10 rounded-pill bg-primary px-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition hover:bg-primary-dark">{tr(ui.common.apply, locale)}</button>
          </form>
          {couponState && <p role="status" className={`mt-2 text-[11px] ${couponState.ok ? "text-success dark:text-success-soft" : "text-error"}`}>{couponState.message}</p>}
          <ButtonLink href="/checkout" className="mt-5 w-full">{tr(ui.cart.checkout, locale)}</ButtonLink>
          <p className="mt-3 text-center text-[10px] uppercase tracking-[0.14em] text-muted dark:text-ivory/40">{locale === "es" ? "Pago seguro · Coordinamos por WhatsApp" : "Secure payment · We confirm on WhatsApp"}</p>
          {cartExpiresAt && (
            <p className="mt-3 rounded-btn bg-mauve-soft/40 px-3 py-2 text-center text-[11px] text-ink/75 dark:bg-mauve/15 dark:text-ivory/70">
              {locale === "es" ? "Compras sin cuenta: tu carrito se guarda durante 24 horas." : "Shopping as a guest: your cart is kept for 24 hours."}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
