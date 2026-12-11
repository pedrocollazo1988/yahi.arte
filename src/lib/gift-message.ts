import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Enlace de la tarjeta digital de un pedido de regalo: /tarjeta/<id>.<firma>. La firma (HMAC con
// AUTH_SECRET) evita adivinar enlaces y no da acceso al seguimiento ni a los datos del comprador.
const sign = (orderId: string) => createHmac("sha256", process.env.AUTH_SECRET || "yahi-dev").update(`card:${orderId}`).digest("base64url").slice(0, 16);

export const cardSlug = (orderId: string) => `${orderId}.${sign(orderId)}`;

export function orderIdFromCardSlug(slug: string) {
  const [id, signature] = slug.split(".");
  if (!id || !signature) return null;
  const expected = Buffer.from(sign(id));
  const given = Buffer.from(signature);
  return expected.length === given.length && timingSafeEqual(expected, given) ? id : null;
}

/** La dedicatoria se guarda dentro de las notas del pedido («Dedicatoria: …»). */
export function dedicationFrom(notes: string | null | undefined) {
  const match = /Dedicatoria: (.*?)(?: · Pago: |$)/s.exec(notes ?? "");
  return match?.[1]?.trim() || null;
}
