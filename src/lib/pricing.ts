import { findUsableGiftCard } from "@/lib/gift-cards";
import "server-only";
import { prisma } from "@/lib/prisma";
import { getStoreProducts } from "@/lib/store";
import { getStoreCombos } from "@/lib/content-store";
import { getBuilderOptions } from "@/lib/builder-options";
import { pick, type Locale } from "@/lib/i18n";

// El servidor es quien pone los precios (propuesta 4.4): el navegador solo dice QUÉ quiere y CUÁNTO.
// Aquí se recalculan precio, existencias, cupón y envío antes de mostrar el total y al crear el pedido.

export type TierKey = "essential" | "special" | "premium";
export type CartLineInput = {
  key?: string;
  kind?: string;
  id?: string;
  slug?: string;
  qty?: number;
  tierKey?: TierKey;
  baseId?: string;
  extras?: string[];
  note?: string;
};

export type PricedLine = {
  key: string;
  kind: "product" | "combo" | "build";
  slug: string;
  name: string;
  unitPrice: number;
  qty: number;
  total: number;
  note?: string;
  productId?: string;
  stock?: number;
  prepDays?: number;
};

export type LineIssue = { key: string; name: string; type: "unavailable" | "stock" | "price"; available?: number; price?: number };

export type CouponResult =
  | { ok: true; code: string; type: string; value: number; discount: number; freeShipping: boolean }
  | { ok: false; code: string; reason: "not_found" | "expired" | "min_purchase" | "used" | "first_purchase"; minPurchase?: number };

const round = (value: number) => Math.round(value * 100) / 100;
const TIERS: TierKey[] = ["essential", "special", "premium"];

export async function priceLines(input: CartLineInput[], locale: Locale = "es") {
  const lines: PricedLine[] = [];
  const issues: LineIssue[] = [];
  const list = Array.isArray(input) ? input.slice(0, 60) : [];
  if (list.length === 0) return { lines, issues, subtotal: 0, prepDays: 0 };

  const needsProducts = list.some((item) => item.kind !== "combo");
  const needsCombos = list.some((item) => item.kind === "combo" && !item.baseId);
  const needsBuilder = list.some((item) => item.kind === "combo" && item.baseId);
  const [products, combos, builder] = await Promise.all([
    needsProducts ? getStoreProducts() : Promise.resolve([]),
    needsCombos ? getStoreCombos() : Promise.resolve([]),
    needsBuilder ? getBuilderOptions(locale) : Promise.resolve({ bases: [], extras: [] })
  ]);

  for (const item of list) {
    const qty = Math.min(99, Math.max(1, Math.trunc(Number(item.qty) || 1)));
    const key = String(item.key ?? `${item.kind}-${item.slug}-${item.id}`).slice(0, 140);
    const note = item.note ? String(item.note).slice(0, 400) : undefined;

    if (item.kind === "combo" && item.baseId) {
      const base = builder.bases.find((option) => option.id === item.baseId);
      if (!base) { issues.push({ key, name: String(item.slug ?? "Regalo armado"), type: "unavailable" }); continue; }
      const extras = (Array.isArray(item.extras) ? item.extras : []).map((id) => builder.extras.find((option) => option.id === id)).filter(Boolean) as { id: string; name: string; price: number }[];
      const unit = round(base.price + extras.reduce((sum, extra) => sum + extra.price, 0));
      lines.push({ key, kind: "build", slug: "arma-tu-regalo", name: `${locale === "es" ? "Regalo armado" : "Custom gift"} · ${base.name}`, unitPrice: unit, qty, total: round(unit * qty), note, prepDays: 1 });
      continue;
    }

    if (item.kind === "combo") {
      const combo = combos.find((row) => row.slug === item.slug || row.id === item.id);
      if (!combo) { issues.push({ key, name: String(item.slug ?? "Combo"), type: "unavailable" }); continue; }
      const tier = TIERS.includes(item.tierKey as TierKey) ? (item.tierKey as TierKey) : "special";
      const unit = round(combo.prices[tier]);
      const tierName = { essential: { es: "Esencial", en: "Essential" }, special: { es: "Especial", en: "Special" }, premium: { es: "Premium", en: "Premium" } }[tier][locale];
      if (combo.stock <= 0) { issues.push({ key, name: pick(combo.name, locale), type: "unavailable" }); continue; }
      if (combo.stock < qty) issues.push({ key, name: pick(combo.name, locale), type: "stock", available: combo.stock });
      const finalQty = Math.min(qty, combo.stock);
      lines.push({ key, kind: "combo", slug: combo.slug, name: `${pick(combo.name, locale)} · ${tierName}`, unitPrice: unit, qty: finalQty, total: round(unit * finalQty), note, stock: combo.stock, prepDays: 1 });
      continue;
    }

    const product = products.find((row) => row.slug === item.slug) ?? products.find((row) => row.id === item.id);
    if (!product) { issues.push({ key, name: String(item.slug ?? "Producto"), type: "unavailable" }); continue; }
    const name = pick(product.name, locale);
    if (product.stock <= 0) { issues.push({ key, name, type: "unavailable" }); continue; }
    if (product.stock < qty) issues.push({ key, name, type: "stock", available: product.stock });
    const finalQty = Math.min(qty, product.stock);
    lines.push({ key, kind: "product", slug: product.slug, name, unitPrice: round(product.price), qty: finalQty, total: round(product.price * finalQty), note, stock: product.stock, prepDays: product.prepDays });
  }

  const subtotal = round(lines.reduce((sum, line) => sum + line.total, 0));
  const prepDays = lines.reduce((max, line) => Math.max(max, line.prepDays ?? 1), 0);
  return { lines, issues, subtotal, prepDays };
}

/** Los productos de la base (por slug) para guardar productId y descontar existencias. */
export async function productIdsBySlug(slugs: string[]) {
  if (slugs.length === 0) return new Map<string, { id: string; costUsd: number }>();
  const rows = await prisma.product.findMany({ where: { slug: { in: slugs }, deletedAt: null }, select: { id: true, slug: true, costUsd: true } });
  return new Map(rows.map((row) => [row.slug, { id: row.id, costUsd: Number(row.costUsd ?? 0) }]));
}

export async function checkCoupon(rawCode: string, subtotal: number, email?: string | null): Promise<CouponResult | null> {
  const code = String(rawCode ?? "").trim().toUpperCase().slice(0, 40);
  if (!code) return null;
  const coupon = await prisma.coupon.findUnique({ where: { code }, include: { _count: { select: { redemptions: true } } } });
  if (!coupon) {
    // El mismo campo sirve para las tarjetas regalo: se descuenta su saldo, hasta el subtotal.
    const gift = await findUsableGiftCard(code);
    if (gift) {
      if (!gift.usable) return { ok: false, code, reason: gift.reason };
      const balance = Number(gift.card.balanceUsd);
      return { ok: true, code, type: "giftcard", value: balance, discount: round(Math.min(subtotal, balance)), freeShipping: false };
    }
  }
  if (!coupon || !coupon.active) return { ok: false, code, reason: "not_found" };
  const now = new Date();
  if (coupon.validFrom > now || coupon.validTo < now) return { ok: false, code, reason: "expired" };
  const min = coupon.minPurchaseUsd == null ? 0 : Number(coupon.minPurchaseUsd);
  if (subtotal < min) return { ok: false, code, reason: "min_purchase", minPurchase: min };
  if (coupon.maxUses && coupon._count.redemptions >= coupon.maxUses) return { ok: false, code, reason: "used" };
  if (email && (coupon.firstPurchaseOnly || coupon.maxUsesPerCustomer)) {
    const normalized = email.trim().toLowerCase();
    if (coupon.firstPurchaseOnly) {
      const previous = await prisma.order.count({ where: { buyerEmail: normalized, status: { notIn: ["CANCELLED"] } } });
      if (previous > 0) return { ok: false, code, reason: "first_purchase" };
    }
    if (coupon.maxUsesPerCustomer) {
      const mine = await prisma.couponRedemption.count({ where: { couponId: coupon.id, order: { buyerEmail: normalized } } });
      if (mine >= coupon.maxUsesPerCustomer) return { ok: false, code, reason: "used" };
    }
  }
  const value = Number(coupon.value);
  const discount = coupon.type === "percentage" ? round(subtotal * Math.min(100, value) / 100) : coupon.type === "fixed" ? round(Math.min(subtotal, value)) : 0;
  return { ok: true, code, type: coupon.type, value, discount, freeShipping: coupon.type === "shipping" };
}

export function couponMessage(result: CouponResult, locale: Locale) {
  if (result.ok) {
    if (result.freeShipping) return locale === "es" ? "Cupón aplicado: envío gratis." : "Coupon applied: free shipping.";
    if (result.type === "giftcard") {
      const left = round(result.value - result.discount);
      return locale === "es"
        ? `Tarjeta regalo aplicada: se descuentan ${result.discount} USD${left > 0 ? ` y te quedan ${left} USD para otra compra` : ""}.`
        : `Gift card applied: ${result.discount} USD off${left > 0 ? `, ${left} USD left for another order` : ""}.`;
    }
    return locale === "es" ? `Cupón aplicado: ${result.type === "percentage" ? `${result.value}% de descuento` : `${result.value} USD de descuento`}.` : "Coupon applied.";
  }
  const es: Record<string, string> = {
    not_found: "Ese cupón no existe o ya no está activo.",
    expired: "Ese cupón está caducado.",
    min_purchase: `Este cupón pide una compra mínima de ${result.minPurchase ?? 0} USD.`,
    used: "Ese cupón ya alcanzó su límite de usos.",
    first_purchase: "Ese cupón es solo para la primera compra."
  };
  const en: Record<string, string> = {
    not_found: "That coupon does not exist or is no longer active.",
    expired: "That coupon has expired.",
    min_purchase: `This coupon needs a minimum purchase of ${result.minPurchase ?? 0} USD.`,
    used: "That coupon has reached its usage limit.",
    first_purchase: "That coupon is only for a first purchase."
  };
  return (locale === "es" ? es : en)[result.reason];
}
