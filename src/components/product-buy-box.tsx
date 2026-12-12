"use client";

import { Heart, Minus, Plus, ShoppingBag } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { daysLabel, ui, tr, type Locale } from "@/lib/i18n";
import { cn, formatPrice, whatsappLink } from "@/lib/utils";
import { track } from "@/lib/analytics";

export function ProductBuyBox({
  product, locale, zonesText
}: {
  /** Texto de entrega ya adaptado a lo activo en el panel (recogida sí o no). */
  zonesText?: string;
  product: { id: string; slug: string; name: string; price: number; stock: number; colors: boolean; message: boolean; prepDays: number; imageUrl?: string };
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
      id: product.id, kind: "product", slug: product.slug, name: product.name, price: product.price, qty, note, image: product.imageUrl
    });
    setAdding(false);
    if (added) {
      notify(tr(ui.common.added, locale));
      track("add_to_cart", { item_id: product.id, item_name: product.name, value: product.price * qty, quantity: qty, currency: "USD" });
    }
  }

  const waMessage = locale === "es"
    ? `Hola Yahi@rte, quiero pedir «${product.name}» (${formatPrice(product.price)}).`
    : `Hi Yahi@rte, I'd like to order “${product.name}” (${formatPrice(product.price)}).`;

  return (
    <div className="space-y-5">
      <div className="flex items-end gap-3">
        <span className="font-serif text-[2.7rem] leading-none tabular-nums text-ink dark:text-ivory">{formatPrice(product.price)}</span>
        <span className="pb-1 text-xs text-muted dark:text-ivory/50">USD · {product.stock} {tr(ui.common.units, locale)}</span>
      </div>

      {(product.colors || product.message) && (
        <div className="space-y-4 rounded-card border border-line bg-clay/45 p-4 dark:border-ivory/10 dark:bg-night-raised">
          <p className="text-sm font-semibold text-ink dark:text-ivory">{tr(ui.product.personalization, locale)}</p>
          {product.colors && (
            <label className="block text-xs text-muted dark:text-ivory/60">
              {tr(ui.product.color, locale)}
              <select value={color} onChange={(e) => setColor(e.target.value)} className="mt-1 w-full rounded-btn border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/30 dark:border-ivory/15 dark:bg-night dark:text-ivory">
                <option value="">{locale === "es" ? "Elige un color" : "Choose a colour"}</option>
                {["Champán", "Rosa", "Blanco", "Terracota", "Verde salvia"].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </label>
          )}
          {product.message && (
            <>
              <label className="block text-xs text-muted dark:text-ivory/60">
                {tr(ui.product.nameOnCard, locale)}
                <input value={name} onChange={(e) => setName(e.target.value)} maxLength={40} className="mt-1 w-full rounded-btn border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/30 dark:border-ivory/15 dark:bg-night dark:text-ivory" />
              </label>
              <label className="block text-xs text-muted dark:text-ivory/60">
                {tr(ui.product.message, locale)}
                <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={180} rows={3} placeholder={tr(ui.product.messagePlaceholder, locale)} className="mt-1 w-full resize-none rounded-btn border border-line bg-paper px-3 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/30 dark:border-ivory/15 dark:bg-night dark:text-ivory" />
              </label>
              <div className="border border-champagne/40 bg-ivory p-4 text-center dark:bg-night">
                <p className="font-script text-3xl text-primary dark:text-champagne">{name || (locale === "es" ? "Tu nombre" : "Your name")}</p>
                <p className="mt-1 text-xs italic text-muted dark:text-ivory/60">{message || (locale === "es" ? "Tu dedicatoria aparecerá aquí." : "Your message will appear here.")}</p>
              </div>
            </>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="inline-flex items-center rounded-btn border border-line dark:border-ivory/15">
          <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center text-ink/70 transition hover:text-forest dark:text-ivory/70" aria-label={tr(ui.common.remove, locale)}><Minus className="h-4 w-4" /></button>
          <span className="w-8 text-center text-sm font-semibold tabular-nums text-ink dark:text-ivory">{qty}</span>
          <button type="button" onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="grid h-11 w-11 place-items-center text-ink/70 transition hover:text-forest dark:text-ivory/70" aria-label={tr(ui.common.addToCart, locale)}><Plus className="h-4 w-4" /></button>
        </div>
        <button type="button" onClick={() => toggleWish(product.slug)} aria-pressed={active} aria-label={tr(ui.account.wishlist, locale)} className={cn("grid h-11 w-11 place-items-center rounded-btn border border-line transition hover:border-mauve dark:border-ivory/15", active && "border-mauve bg-mauve-soft/50 dark:bg-mauve/15")}>
          <Heart className={cn("h-4 w-4", active ? "fill-mauve text-mauve" : "text-ink/60 dark:text-ivory/60")} strokeWidth={1.5} aria-hidden />
        </button>
        <button type="button" onClick={handleAdd} disabled={product.stock <= 0 || adding} className="inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-btn bg-forest px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto sm:flex-1">
          <ShoppingBag className="h-4 w-4" aria-hidden /> {product.stock > 0 ? tr(ui.common.addToCart, locale) : tr(ui.product.outOfStock, locale)}
        </button>
      </div>

      <a href={whatsappLink(waMessage)} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { item_id: product.id, item_name: product.name, placement: "product" })} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-btn border border-primary/40 px-6 py-3 text-sm font-medium text-primary transition hover:bg-clay dark:border-champagne/40 dark:text-champagne dark:hover:bg-ivory/5">
        {tr(ui.checkout.whatsappOrder, locale)}
      </a>

      <p className="text-xs leading-relaxed text-muted dark:text-ivory/50">{tr(ui.product.stockNote, locale)} {daysLabel(product.prepDays, locale)} · {zonesText ?? tr(ui.product.zones, locale)}</p>
    </div>
  );
}
