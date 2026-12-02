"use client";

import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { daysLabel, ui, tr, type Locale } from "@/lib/i18n";
import { cn, formatPrice, whatsappLink } from "@/lib/utils";

export function ProductBuyBox({
  product, locale
}: {
  product: { id: string; slug: string; name: string; price: number; stock: number; colors: boolean; message: boolean; prepDays: number };
  locale: Locale;
}) {
  const { add, notify, toggleWish, hasWish, mounted } = useStore();
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState("");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);
  const active = mounted && hasWish(product.slug);

  async function handleAdd() {
    if (adding) return;
    setAdding(true);
    const note = [color && `Color: ${color}`, name && `Nombre: ${name}`, message && `Mensaje: ${message}`].filter(Boolean).join(" · ");
    const added = await add({
      key: `product-${product.id}-${color}-${name}-${message}`.slice(0, 120),
      id: product.id, kind: "product", slug: product.slug, name: product.name, price: product.price, qty, note
    });
    setAdding(false);
    if (added) notify(tr(ui.common.added, locale));
  }

  const waMessage = locale === "es"
    ? `Hola Yahi@rte, quiero pedir «${product.name}» (${formatPrice(product.price)}).`
    : `Hi Yahi@rte, I'd like to order “${product.name}” (${formatPrice(product.price)}).`;

  return (
    <div className="space-y-5">
      <div className="flex items-end gap-3">
        <span className="font-serif text-4xl text-ink dark:text-white">{formatPrice(product.price)}</span>
        <span className="pb-1 text-xs text-muted dark:text-white/50">USD · {product.stock} {tr(ui.common.units, locale)}</span>
      </div>

      {(product.colors || product.message) && (
        <div className="space-y-4 rounded-2xl border border-ink/10 bg-white/60 p-4 dark:border-white/10 dark:bg-white/5">
          <p className="text-sm font-semibold text-ink dark:text-white">{tr(ui.product.personalization, locale)}</p>
          {product.colors && (
            <label className="block text-xs text-muted dark:text-white/60">
              {tr(ui.product.color, locale)}
              <select value={color} onChange={(e) => setColor(e.target.value)} className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink dark:border-white/15 dark:bg-[#1a1a1a] dark:text-white">
                <option value="">{locale === "es" ? "Elige un color" : "Choose a colour"}</option>
                {["Champán", "Rosa", "Blanco", "Terracota", "Verde salvia"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          )}
          {product.message && (
            <>
              <label className="block text-xs text-muted dark:text-white/60">
                {tr(ui.product.nameOnCard, locale)}
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className="mt-1 w-full rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink dark:border-white/15 dark:bg-[#1a1a1a] dark:text-white" />
              </label>
              <label className="block text-xs text-muted dark:text-white/60">
                {tr(ui.product.message, locale)}
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={180} rows={3} placeholder={tr(ui.product.messagePlaceholder, locale)} className="mt-1 w-full resize-none rounded-xl border border-ink/15 bg-white px-3 py-2 text-sm text-ink dark:border-white/15 dark:bg-[#1a1a1a] dark:text-white" />
              </label>
              <div className="rounded-xl border border-copper/30 bg-ivory p-3 text-center dark:bg-white/5">
                <p className="font-script text-2xl text-copper">{name || (locale === "es" ? "Tu nombre" : "Your name")}</p>
                <p className="mt-1 text-xs italic text-muted dark:text-white/60">{message || (locale === "es" ? "Tu dedicatoria aparecerá aquí." : "Your message will appear here.")}</p>
              </div>
            </>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center rounded-full border border-ink/15 dark:border-white/15">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-10 w-10 place-items-center text-ink/70 dark:text-white/70" aria-label={tr(ui.common.remove, locale)}><Minus className="h-4 w-4" /></button>
          <span className="w-8 text-center text-sm font-semibold text-ink dark:text-white">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="grid h-10 w-10 place-items-center text-ink/70 dark:text-white/70" aria-label={tr(ui.common.addToCart, locale)}><Plus className="h-4 w-4" /></button>
        </div>
        <button type="button" onClick={handleAdd} disabled={product.stock <= 0 || adding} className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-copper-solid px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
          <ShoppingBag className="h-4 w-4" aria-hidden /> {product.stock > 0 ? tr(ui.common.addToCart, locale) : tr(ui.product.outOfStock, locale)}
        </button>
        <button type="button" onClick={() => toggleWish(product.slug)} aria-pressed={active} aria-label={tr(ui.account.wishlist, locale)} className={cn("grid h-11 w-11 place-items-center rounded-full border border-ink/15 dark:border-white/15", active && "border-copper-dark")}>
          <Heart className={cn("h-4 w-4", active ? "fill-copper-dark text-copper-dark" : "text-ink/60 dark:text-white/60")} aria-hidden />
        </button>
      </div>

      <a href={whatsappLink(waMessage)} target="_blank" rel="noopener noreferrer" className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-copper/40 px-6 py-3 text-sm font-medium text-copper transition hover:bg-copper/10">
        {tr(ui.checkout.whatsappOrder, locale)}
      </a>

      <p className="text-xs leading-relaxed text-muted dark:text-white/50">{tr(ui.product.stockNote, locale)} {daysLabel(product.prepDays, locale)} · {tr(ui.product.zones, locale)}</p>
    </div>
  );
}
