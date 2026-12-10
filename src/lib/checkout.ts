import "server-only";
import { checkCoupon, couponMessage, priceLines, type CartLineInput } from "@/lib/pricing";
import { getDeliveryOptions, shippingFor } from "@/lib/delivery";
import { addDays, todayCuba } from "@/lib/validation";
import type { Locale } from "@/lib/i18n";

const round = (value: number) => Math.round(value * 100) / 100;

export type QuoteInput = {
  items: CartLineInput[];
  coupon?: string;
  email?: string;
  fulfillment?: "pickup" | "delivery";
  zoneId?: string;
  locale: Locale;
};

/** Total calculado por el servidor: precios, existencias, cupón, envío y primera fecha posible. */
export async function computeQuote(input: QuoteInput) {
  const [priced, delivery] = await Promise.all([priceLines(input.items, input.locale), getDeliveryOptions()]);
  const coupon = input.coupon ? await checkCoupon(input.coupon, priced.subtotal, input.email) : null;
  const fulfillment = input.fulfillment === "pickup" && delivery.pickup ? "pickup" : delivery.zones.length ? (input.fulfillment ?? "delivery") : "pickup";
  const zone = fulfillment === "delivery" ? delivery.zones.find((item) => item.id === input.zoneId) ?? (delivery.zones.length === 1 ? delivery.zones[0] : undefined) : undefined;
  const discount = coupon?.ok ? coupon.discount : 0;
  const baseShipping = fulfillment === "delivery" ? shippingFor(zone, priced.subtotal) : 0;
  const shipping = coupon?.ok && coupon.freeShipping ? 0 : baseShipping;
  const total = round(Math.max(0, priced.subtotal - discount) + shipping);
  const leadDays = Math.max(priced.prepDays || 1, fulfillment === "delivery" && zone ? zone.days : 0);
  const earliest = addDays(todayCuba(), leadDays);
  return {
    ...priced,
    discount,
    shipping,
    total,
    fulfillment,
    zone,
    earliest,
    delivery,
    coupon: coupon ? { ...coupon, message: couponMessage(coupon, input.locale) } : null,
    belowMinimum: Boolean(zone && zone.minOrder > 0 && priced.subtotal < zone.minOrder)
  };
}
