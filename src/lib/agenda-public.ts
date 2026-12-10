import "server-only";
import { prisma } from "@/lib/prisma";
import type { Locale } from "@/lib/i18n";
import { getBlockedDates } from "@/lib/delivery";
import { cubaYmd } from "@/lib/cuba-time";
import type { BookingKit, BookingType } from "@/components/appointment-booking";

export const RENTAL_TYPE_SLUG = "alquiler-decoracion";

export async function getBookingTypes(locale: Locale): Promise<BookingType[]> {
  try {
    const rows = await prisma.appointmentType.findMany({ where: { active: true, slug: { not: RENTAL_TYPE_SLUG } }, orderBy: [{ position: "asc" }, { nameEs: "asc" }] });
    return rows.map((row) => ({
      id: row.id,
      name: locale === "en" && row.nameEn ? row.nameEn : row.nameEs,
      description: (locale === "en" && row.descriptionEn ? row.descriptionEn : row.descriptionEs) ?? "",
      mode: row.mode === "day" ? "day" : "slot",
      durationMin: row.durationMin
    }));
  } catch {
    return [];
  }
}

export async function getRentalKits(locale: Locale) {
  try {
    const type = await prisma.appointmentType.findUnique({ where: { slug: RENTAL_TYPE_SLUG } });
    if (!type || !type.active) return { type: null, kits: [] };
    const kits = await prisma.rentalKit.findMany({ where: { active: true }, orderBy: [{ position: "asc" }, { nameEs: "asc" }] });
    return {
      type,
      kits: kits.map((kit) => ({
        id: kit.id,
        slug: kit.slug,
        name: locale === "en" && kit.nameEn ? kit.nameEn : kit.nameEs,
        description: (locale === "en" && kit.descriptionEn ? kit.descriptionEn : kit.descriptionEs) ?? "",
        includes: kit.includesEs ?? "",
        imageUrl: kit.imageUrl,
        priceUsd: Number(kit.priceUsd),
        depositUsd: Number(kit.depositUsd),
        typeId: type.id
      }))
    };
  } catch {
    return { type: null, kits: [] };
  }
}

export type PublicKit = Awaited<ReturnType<typeof getRentalKits>>["kits"][number];
export const toBookingKit = (kit: PublicKit): BookingKit => ({ id: kit.id, name: kit.name, priceUsd: kit.priceUsd, depositUsd: kit.depositUsd, typeId: kit.typeId });

/** Días en que no se aceptan eventos: cierres del panel y días con el cupo de «Aparta tu fecha» lleno. */
export async function getEventBlockedDays() {
  try {
    const [blocked, type] = await Promise.all([
      getBlockedDates(["general", "events", "agenda"]),
      prisma.appointmentType.findFirst({ where: { mode: "day", active: true, slug: { not: RENTAL_TYPE_SLUG } }, orderBy: { position: "asc" } })
    ]);
    if (!type) return blocked;
    const booked = await prisma.appointment.groupBy({
      by: ["day"],
      where: { typeId: type.id, status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] }, day: { gte: new Date(Date.now() - 86_400_000) } },
      _count: { _all: true }
    });
    const full = booked.filter((row) => row._count._all >= type.capacityPerDay).map((row) => cubaYmd(row.day));
    return [...new Set([...blocked, ...full])];
  } catch {
    return [];
  }
}
