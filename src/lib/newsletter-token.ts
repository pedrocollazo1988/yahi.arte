import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

type NewsletterPurpose = "confirm" | "unsubscribe";

type NewsletterPayload = {
  email: string;
  locale: "es" | "en";
  purpose: NewsletterPurpose;
  exp: number;
};

const secret = () => {
  const value = process.env.AUTH_SECRET;
  if (value) return value;
  if (process.env.NODE_ENV === "production") return null;
  return "dev-only-newsletter-secret";
};

const sign = (payload: string) => {
  const key = secret();
  return key ? createHmac("sha256", key).update(payload).digest("base64url") : "";
};

export function createNewsletterToken(email: string, locale: "es" | "en", purpose: NewsletterPurpose, days = 7) {
  if (!secret()) throw new Error("AUTH_SECRET no está configurado.");
  const payload: NewsletterPayload = {
    email: email.trim().toLowerCase(),
    locale,
    purpose,
    exp: Date.now() + days * 24 * 60 * 60 * 1000
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function readNewsletterToken(token: string | undefined | null): NewsletterPayload | null {
  if (!token || !secret()) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const expected = sign(encoded);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as NewsletterPayload;
    if (!payload.email || !payload.locale || !payload.purpose || !payload.exp) return null;
    if (payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}
