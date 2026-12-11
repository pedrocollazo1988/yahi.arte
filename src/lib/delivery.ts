import { memo } from "@/lib/memo";
import "server-only";
import { prisma } from "@/lib/prisma";

// Formas de entrega que ofrece la tienda (Pedro, dic 2026: por ahora solo recogida en el local
// de Artemisa y envío a domicilio en Artemisa). Las zonas activas salen de la base y se gestionan
// en Panel → Configuración → Geografía; activar otra zona no necesita tocar código.

export type DeliveryZone = { id: string; name: string; province: string; municipality: string; fee: number; days: number; minOrder: number; freeFrom: number | null };
export type PickupPoint = { id: string; name: string; address: string; hours: string };
export type DeliverySlotOption = { id: string; name: string; start: string; end: string };

export type DeliveryOptions = {
  zones: DeliveryZone[];
  pickup: PickupPoint | null;
  slots: DeliverySlotOption[];
  blocked: string[];
};

const ymd = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana" }).format(date);

export async function getBlockedDates(types?: string[]) {
  try {
    const rows = await prisma.blockedDate.findMany({
      where: { date: { gte: new Date(Date.now() - 86_400_000) }, ...(types ? { type: { in: types } } : {}) },
      orderBy: { date: "asc" },
      take: 400
    });
    return rows.map((row) => ymd(row.date));
  } catch {
    return [];
  }
}

export function getDeliveryOptions(): Promise<DeliveryOptions> {
  return memo("delivery", deliveryOptions);
}

async function deliveryOptions(): Promise<DeliveryOptions> {
  try {
    const now = new Date();
    const [zones, pickup, slots, blocked] = await Promise.all([
      prisma.zone.findMany({
        where: { active: true, OR: [{ disabledUntil: null }, { disabledUntil: { lt: now } }] },
        include: { province: true, municipality: true },
        orderBy: [{ shippingFeeUsd: "asc" }, { name: "asc" }]
      }),
      prisma.pickupLocation.findFirst({ where: { active: true }, orderBy: { name: "asc" } }),
      prisma.deliverySlot.findMany({ where: { active: true }, orderBy: { startTime: "asc" } }),
      getBlockedDates(["general", "delivery"])
    ]);
    return {
      zones: zones.map((zone) => ({
        id: zone.id,
        name: zone.name,
        province: zone.province.name,
        municipality: zone.municipality?.name ?? zone.province.name,
        fee: Number(zone.shippingFeeUsd),
        days: zone.estimatedDays,
        minOrder: Number(zone.minOrderUsd),
        freeFrom: zone.freeShippingFromUsd == null ? null : Number(zone.freeShippingFromUsd)
      })),
      pickup: pickup ? { id: pickup.id, name: pickup.name, address: pickup.address, hours: pickup.hours } : null,
      slots: slots.map((slot) => ({ id: slot.id, name: slot.name, start: slot.startTime, end: slot.endTime })),
      blocked
    };
  } catch (error) {
    console.error("No se pudieron cargar las opciones de entrega.", error);
    return { zones: [], pickup: null, slots: [], blocked: [] };
  }
}

export function shippingFor(zone: DeliveryZone | undefined, subtotal: number) {
  if (!zone) return 0;
  if (zone.freeFrom != null && subtotal >= zone.freeFrom) return 0;
  return zone.fee;
}

/** Primer día en que se puede entregar o recoger, según el tiempo de preparación. */
export function earliestDate(prepDays: number) {
  const date = new Date(Date.now() + Math.max(0, prepDays) * 86_400_000);
  return ymd(date);
}

export { ymd as cubaDate };

/** Un renglón por municipio con envío (la tarifa y el plazo más bajos), para la cabecera. */
export function deliveryAreas(zones: DeliveryZone[]) {
  const byName = new Map<string, { name: string; fee: number; days: number }>();
  for (const zone of zones) {
    const current = byName.get(zone.municipality);
    if (!current || zone.fee < current.fee) byName.set(zone.municipality, { name: zone.municipality, fee: zone.fee, days: zone.days });
  }
  return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name, "es"));
}
