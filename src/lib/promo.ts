import "server-only";
import { memo } from "@/lib/memo";
import { prisma } from "@/lib/prisma";

// Aviso de cupón en la barra superior de la tienda (Pedro, 11 dic 2026): solo sale si en
// Panel → Marketing → Cupones se pulsa «Anunciar en la barra» en un cupón activo y vigente.
// Sin cupón anunciado, la barra no muestra ningún descuento.

export const PROMO_SETTING = "anuncio-cupon";
export type BarPromo = { code: string; short: { es: string; en: string }; long: { es: string; en: string } };

const money = (value: number) => `${Number.isInteger(value) ? value : value.toFixed(2)} USD`;

export function getBarPromo(): Promise<BarPromo | null> {
  return memo("promo:barra", async () => {
    try {
      const setting = await prisma.setting.findUnique({ where: { key: PROMO_SETTING } });
      const couponId = (setting?.value as { couponId?: string } | null)?.couponId;
      if (!couponId) return null;
      const coupon = await prisma.coupon.findUnique({ where: { id: couponId }, include: { _count: { select: { redemptions: true } } } });
      const now = new Date();
      if (!coupon || !coupon.active || coupon.validFrom > now || coupon.validTo < now) return null;
      if (coupon.maxUses != null && coupon._count.redemptions >= coupon.maxUses) return null;
      const value = Number(coupon.value);
      const offer =
        coupon.type === "percentage" ? { es: `${value}% de descuento`, en: `${value}% off` }
        : coupon.type === "shipping" ? { es: "Envío gratis", en: "Free delivery" }
        : { es: `${money(value)} de descuento`, en: `${money(value)} off` };
      const offerShort = coupon.type === "percentage" ? { es: `${value}%`, en: `${value}% off` } : offer;
      const when = coupon.firstPurchaseOnly
        ? { es: " en tu primera compra", en: coupon.type === "shipping" ? " on your first order" : " your first order" }
        : { es: "", en: "" };
      return {
        code: coupon.code,
        short: { es: `${offerShort.es}${when.es}`, en: `${offerShort.en}${when.en}` },
        long: { es: `${offer.es}${when.es} con el código ${coupon.code}`, en: `${offer.en}${when.en} with code ${coupon.code}` }
      };
    } catch (error) {
      console.error("No se pudo cargar el cupón anunciado.", error);
      return null;
    }
  });
}
