import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export type TicketLocale = "es" | "en";

type TicketPayload = {
  orderId: string;
  locale: TicketLocale;
  exp: number;
};

const secret = () => {
  const value = process.env.AUTH_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") return null;
  return "dev-only-ticket-secret";
};

const sign = (payload: string) => {
  const key = secret();
  return key ? createHmac("sha256", key).update(payload).digest("base64url") : "";
};

export function createTicketToken(orderId: string, locale: TicketLocale = "es", days = 7) {
  if (!secret()) throw new Error("AUTH_SECRET no está configurado.");
  const payload: TicketPayload = { orderId, locale, exp: Date.now() + days * 24 * 60 * 60 * 1000 };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function readTicketToken(token: string | undefined | null): TicketPayload | null {
  if (!token || !secret()) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as TicketPayload;
    if (!payload.orderId || !payload.locale || !payload.exp) return null;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export function ticketPath(orderId: string, locale: TicketLocale = "es") {
  try {
    return `/api/tickets/${encodeURIComponent(createTicketToken(orderId, locale))}`;
  } catch {
    return null;
  }
}
