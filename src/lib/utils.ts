import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatPrice = (amount: number) =>
  Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;

export const formatCup = (amount: number, rate: number) =>
  `${Math.round(amount * rate).toLocaleString("es-CU")} CUP`;

export function whatsappLink(message: string, phone = process.env.NEXT_PUBLIC_WHATSAPP ?? "5353221563") {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export const slugify = (value: string) =>
  value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const discountPct = (price: number, compareAt?: number) =>
  compareAt && compareAt > price ? Math.round((1 - price / compareAt) * 100) : 0;

export const todayISO = () => new Date().toISOString().slice(0, 10);

export function relativeDate(iso: string, locale: "es" | "en") {
  const date = new Date(iso + "T12:00:00");
  return date.toLocaleDateString(locale === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric" });
}
