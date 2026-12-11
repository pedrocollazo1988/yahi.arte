import "server-only";
import { randomInt } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { brandEmail } from "@/lib/email-template";
import { sendEmail } from "@/lib/email";
import { site } from "@/lib/site";
import { formatPrice } from "@/lib/utils";

// Tarjetas regalo y bonos de servicio (Yahi@rte, dic 2026). Como los pagos en Cuba se confirman a mano,
// el equipo las emite desde Panel → Marketing cuando recibe el pago; el código llega por correo a quien
// la recibe y se canjea en el carrito, en el mismo campo del cupón. El saldo sobrante queda para otra compra.

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const giftCardCode = () => `YA-${Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}-${Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("")}`;

export async function findUsableGiftCard(code: string) {
  const card = await prisma.giftCard.findUnique({ where: { code } });
  if (!card) return null;
  if (card.status !== "active") return { card, usable: false as const, reason: "used" as const };
  if (card.expiresAt && card.expiresAt < new Date()) return { card, usable: false as const, reason: "expired" as const };
  if (Number(card.balanceUsd) <= 0) return { card, usable: false as const, reason: "used" as const };
  return { card, usable: true as const };
}

/** Descuenta el saldo dentro de la transacción del pedido. Devuelve false si otra compra lo gastó antes. */
export async function chargeGiftCard(tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0], code: string, amount: number, orderId: string) {
  if (amount <= 0) return true;
  const updated = await tx.giftCard.updateMany({ where: { code, status: "active", balanceUsd: { gte: amount } }, data: { balanceUsd: { decrement: amount } } });
  if (updated.count !== 1) return false;
  const card = await tx.giftCard.findUnique({ where: { code } });
  if (!card) return false;
  await tx.giftCardTransaction.create({ data: { giftCardId: card.id, orderId, amountUsd: -amount, type: "redeem" } });
  if (Number(card.balanceUsd) <= 0) await tx.giftCard.update({ where: { id: card.id }, data: { status: "spent" } });
  return true;
}

export async function sendGiftCardEmail(card: { code: string; balanceUsd: unknown; expiresAt: Date | null; recipientEmail: string | null }, from?: string, message?: string) {
  if (!card.recipientEmail) return { ok: false as const };
  const amount = formatPrice(Number(card.balanceUsd));
  const until = card.expiresAt ? ` Puedes usarla hasta el ${card.expiresAt.toLocaleDateString("es", { day: "numeric", month: "long", year: "numeric", timeZone: "America/Havana" })}.` : "";
  const content = brandEmail({
    locale: "es",
    title: `Tienes una tarjeta regalo de ${amount}`,
    intro: `${from ? `${from} te regala` : "Te regalan"} una tarjeta de ${amount} para usar en Yahi@rte.${message ? ` «${message}»` : ""}${until}`,
    code: card.code,
    action: { label: "Elegir mi regalo", href: `${site.url}/es/catalogo` },
    note: "Escribe el código en el carrito, en el campo «Cupón o tarjeta regalo». Si sobra saldo, queda para tu próxima compra."
  });
  return sendEmail({ to: card.recipientEmail, subject: `Tu tarjeta regalo de Yahi@rte (${amount})`, html: content.html, text: content.text }).catch(() => ({ ok: false as const }));
}
