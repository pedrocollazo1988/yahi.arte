import "server-only";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// Numeración de pedidos consecutiva por año (decidido con Pedro, dic 2026):
// YA-2026-0001, YA-2026-0002… reinicia el 1 de enero en hora de Cuba y nunca reutiliza números
// (un pedido cancelado conserva el suyo). El contador vive en OrderSeries y se incrementa dentro
// de la misma transacción que crea el pedido, así dos compras simultáneas no comparten número.

export type OrderNumbering = { prefix: string; digits: number };

const KEY = "orderNumbering";
export const DEFAULT_NUMBERING: OrderNumbering = { prefix: "YA", digits: 4 };

export function cubaYear(date = new Date()) {
  return Number(new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana", year: "numeric" }).format(date));
}

export function formatOrderCode(year: number, seq: number, numbering: OrderNumbering = DEFAULT_NUMBERING) {
  const number = String(seq).padStart(Math.min(8, Math.max(3, numbering.digits)), "0");
  return numbering.prefix ? `${numbering.prefix}-${year}-${number}` : `${year}-${number}`;
}

export async function getOrderNumbering(): Promise<OrderNumbering> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: KEY } });
    const value = (row?.value ?? {}) as Partial<OrderNumbering>;
    const prefix = typeof value.prefix === "string" ? value.prefix.trim().toUpperCase().slice(0, 6) : DEFAULT_NUMBERING.prefix;
    const digits = Number(value.digits) >= 3 && Number(value.digits) <= 8 ? Number(value.digits) : DEFAULT_NUMBERING.digits;
    return { prefix, digits };
  } catch {
    return DEFAULT_NUMBERING;
  }
}

export async function saveOrderNumbering(input: OrderNumbering) {
  const prefix = input.prefix.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
  const digits = Math.min(8, Math.max(3, Math.trunc(input.digits) || 4));
  await prisma.setting.upsert({ where: { key: KEY }, update: { value: { prefix, digits } }, create: { key: KEY, value: { prefix, digits } } });
  return { prefix, digits };
}

/** Reserva el siguiente número del año dentro de la transacción `tx`. */
export async function nextOrderNumber(tx: Prisma.TransactionClient, date = new Date()) {
  const year = cubaYear(date);
  await tx.$executeRaw`INSERT INTO OrderSeries (year, lastSeq, updatedAt) VALUES (${year}, 0, NOW(3)) ON DUPLICATE KEY UPDATE year = year`;
  await tx.$executeRaw`UPDATE OrderSeries SET lastSeq = lastSeq + 1, updatedAt = NOW(3) WHERE year = ${year}`;
  const series = await tx.orderSeries.findUniqueOrThrow({ where: { year } });
  const numbering = await getOrderNumbering();
  return { year, seq: series.lastSeq, code: formatOrderCode(year, series.lastSeq, numbering) };
}

/** Estado de la serie del año en curso, para el panel. */
export async function getSeriesStatus() {
  const year = cubaYear();
  const [series, numbering, lastUsed] = await Promise.all([
    prisma.orderSeries.findUnique({ where: { year } }),
    getOrderNumbering(),
    prisma.order.aggregate({ where: { year }, _max: { seq: true } })
  ]);
  const last = Math.max(series?.lastSeq ?? 0, lastUsed._max.seq ?? 0);
  return { year, last, next: (series?.lastSeq ?? 0) + 1, numbering, example: formatOrderCode(year, (series?.lastSeq ?? 0) + 1, numbering) };
}

/** Fija el siguiente número (nunca por debajo del último usado + 1). */
export async function setNextNumber(next: number) {
  const year = cubaYear();
  const used = await prisma.order.aggregate({ where: { year }, _max: { seq: true } });
  const minimum = (used._max.seq ?? 0) + 1;
  const target = Math.max(minimum, Math.trunc(next) || minimum);
  await prisma.orderSeries.upsert({ where: { year }, update: { lastSeq: target - 1 }, create: { year, lastSeq: target - 1 } });
  return { target, minimum };
}
