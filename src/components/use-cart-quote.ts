"use client";

import { useEffect, useMemo, useState } from "react";
import type { CartItem } from "@/components/store-provider";
import type { Locale } from "@/lib/i18n";

export type QuoteLine = { key: string; name: string; unitPrice: number; qty: number; total: number; note?: string };
export type QuoteIssue = { key: string; name: string; type: "unavailable" | "stock" | "price"; available?: number };
export type QuoteZone = { id: string; name: string; province: string; municipality: string; fee: number; days: number; minOrder: number; freeFrom: number | null };
export type QuoteResponse = {
  lines: QuoteLine[];
  issues: QuoteIssue[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  fulfillment: "pickup" | "delivery";
  zone?: QuoteZone;
  earliest: string;
  belowMinimum: boolean;
  coupon: null | { ok: boolean; code: string; message: string; freeShipping?: boolean };
  delivery: {
    zones: QuoteZone[];
    pickup: { id: string; name: string; address: string; hours: string } | null;
    slots: { id: string; name: string; start: string; end: string }[];
    blocked: string[];
  };
};

export const COUPON_KEY = "yahi-coupon-v1";

export function cartPayload(cart: CartItem[]) {
  return cart.map((item) => ({ key: item.key, kind: item.kind, id: item.id, slug: item.slug, qty: item.qty, tierKey: item.tierKey, baseId: item.baseId, extras: item.extras, note: item.note }));
}

/** Pide al servidor el total real del carrito (precios, existencias, cupón y envío). */
export function useCartQuote(cart: CartItem[], options: { locale: Locale; coupon?: string; fulfillment?: "pickup" | "delivery"; zoneId?: string; email?: string; enabled?: boolean }) {
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const body = useMemo(
    () => JSON.stringify({ items: cartPayload(cart), coupon: options.coupon, fulfillment: options.fulfillment, zoneId: options.zoneId, email: options.email, locale: options.locale }),
    [cart, options.coupon, options.fulfillment, options.zoneId, options.email, options.locale]
  );

  useEffect(() => {
    if (options.enabled === false) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/cart/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: controller.signal });
        if (!response.ok) throw new Error("quote_failed");
        setQuote((await response.json()) as QuoteResponse);
        setFailed(false);
      } catch (error) {
        if ((error as Error).name !== "AbortError") setFailed(true);
      } finally {
        setLoading(false);
      }
    }, 250);
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [body, options.enabled]);

  return { quote, loading, failed };
}
