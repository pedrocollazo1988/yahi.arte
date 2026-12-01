"use client";

import { Minus, Plus, ShoppingBag, Tag, Trash2 } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { LocalLink } from "@/components/locale";
import { ui, tr, type Locale } from "@/lib/i18n";
import { formatPrice } from "@/lib/utils";
import { provinces } from "@/data/zones";

export function CartView({ locale }: { locale: Locale }) {
  const { cart, setQty, remove, clear, subtotal, mounted } = useStore();
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState(false);
  const [invalid, setInvalid] = useState(false);

  const discount = applied ? Math.round(subtotal * 0.05 * 100) / 100 : 0;
  const zoneIndex = typeof window !== "undefined" ? Number(localStorage.getItem("yahi-zone") ?? "0") : 0;
  const zone = provinces[zoneIndex] ?? provinces[0];
  const shipping = cart.length ? zone.fee : 0;
  const total = subtotal - discount + shipping;

  function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (coupon.trim().toUpperCase() === "HOLA5") { setApplied(true); setInvalid(false); }
    else { setInvalid(true); setApplied(false); }
  }

  if (!mounted) return <div className="py-20 text-center text-sm text-muted">{tr(ui.common.loading, locale)}</div>;

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-champagne/10 text-candy"><ShoppingBag className="h-7 w-7" /></span>
        <h2 className="mt-4 font-serif text-2xl text-ink dark:text-white">{tr(ui.cart.empty, locale)}</h2>
        <p className="mt-2 text-sm text-muted dark:text-white/60">{tr(ui.cart.emptyText, locale)}</p>
        <LocalLink href="/catalogo" className="mt-5 inline-flex rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-6 py-3 text-sm font-semibold text-white">{tr(ui.cart.continueShopping, locale)}</LocalLink>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        {cart.map((item) => (
          <div key={item.key} className="flex gap-4 rounded-2xl border border-ink/8 bg-white p-4 dark:border-white/10 dark:bg-[#171717]">
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-champagne/10 font-serif text-2xl text-candy">{item.name.charAt(0)}</div>
            <div className="min-w-0 flex-1">
              <p className="font-serif text-lg leading-snug text-ink dark:text-white">{item.name}</p>
              {item.tier && <p className="text-[11px] uppercase tracking-wide text-candy">{item.tier}</p>}
              {item.note && <p className="mt-1 line-clamp-2 text-[11px] text-muted dark:text-white/50">{item.note}</p>}
              <div className="mt-2 flex items-center justify-between gap-3">
                <div className="inline-flex items-center rounded-full border border-ink/15 dark:border-white/15">
                  <button type="button" onClick={() => setQty(item.key, item.qty - 1)} className="grid h-8 w-8 place-items-center" aria-label={tr(ui.common.remove, locale)}><Minus className="h-3.5 w-3.5" /></button>
                  <span className="w-7 text-center text-sm font-semibold text-ink dark:text-white">{item.qty}</span>
                  <button type="button" onClick={() => setQty(item.key, item.qty + 1)} className="grid h-8 w-8 place-items-center" aria-label={tr(ui.common.addToCart, locale)}><Plus className="h-3.5 w-3.5" /></button>
                </div>
                <span className="font-serif text-lg text-ink dark:text-white">{formatPrice(item.price * item.qty)}</span>
              </div>
            </div>
            <button type="button" onClick={() => remove(item.key)} className="self-start text-muted hover:text-red-500" aria-label={tr(ui.common.remove, locale)}><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
        <button type="button" onClick={clear} className="text-xs text-muted underline hover:text-red-500 dark:text-white/40">{tr(ui.common.clear, locale)}</button>
      </div>

      <aside className="h-fit rounded-3xl border border-ink/8 bg-white p-6 lg:sticky lg:top-24 dark:border-white/10 dark:bg-[#171717]">
        <h2 className="font-serif text-xl text-ink dark:text-white">{tr(ui.cart.title, locale)}</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between text-ink/70 dark:text-white/60"><dt>{tr(ui.common.subtotal, locale)}</dt><dd>{formatPrice(subtotal)}</dd></div>
          {applied && <div className="flex justify-between text-green-600 dark:text-green-400"><dt>{tr(ui.common.coupon, locale)} HOLA5</dt><dd>-{formatPrice(discount)}</dd></div>}
          <div className="flex justify-between text-ink/70 dark:text-white/60"><dt>{tr(ui.common.shipping, locale)} · {zone.name[locale]}</dt><dd>{formatPrice(shipping)}</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-2 font-semibold text-ink dark:border-white/10 dark:text-white"><dt>{tr(ui.common.total, locale)}</dt><dd className="font-serif text-xl">{formatPrice(total)}</dd></div>
        </dl>
        <form onSubmit={applyCoupon} className="mt-4 flex gap-2">
          <label className="sr-only" htmlFor="coupon">{tr(ui.common.coupon, locale)}</label>
          <div className="flex flex-1 items-center gap-2 rounded-full border border-ink/15 px-3 dark:border-white/15">
            <Tag className="h-3.5 w-3.5 text-candy" />
            <input id="coupon" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder={tr(ui.common.couponPlaceholder, locale)} className="w-full bg-transparent py-2 text-xs text-ink focus:outline-none dark:text-white" />
          </div>
          <button type="submit" className="rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-4 py-2 text-xs font-semibold text-white">{tr(ui.common.apply, locale)}</button>
        </form>
        {invalid && <p className="mt-2 text-[11px] text-red-600">{tr(ui.common.couponInvalid, locale)}</p>}
        {applied && <p className="mt-2 text-[11px] text-green-600 dark:text-green-400">{tr(ui.common.couponApplied, locale)}</p>}
        <LocalLink href="/checkout" className="mt-5 flex w-full items-center justify-center rounded-full bg-gradient-to-r from-candy via-rose-500 to-grape px-6 py-3 text-sm font-semibold text-white">{tr(ui.cart.checkout, locale)}</LocalLink>
        <LocalLink href="/catalogo" className="mt-2 block text-center text-xs text-muted underline dark:text-white/40">{tr(ui.cart.continueShopping, locale)}</LocalLink>
      </aside>
    </div>
  );
}
