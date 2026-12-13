import "server-only";
import { prisma } from "@/lib/prisma";
import { site } from "@/lib/site";

export type BusinessInfo = { name: string; email: string; phone: string; phone2: string; address: string; whatsapp: string };

/** Datos del negocio guardados en el panel (ajuste "business"), con los de site.ts de respaldo. */
export async function getBusiness(): Promise<BusinessInfo> {
  let value: Record<string, unknown> = {};
  try {
    const row = await prisma.setting.findUnique({ where: { key: "business" } });
    if (row?.value && typeof row.value === "object") value = row.value as Record<string, unknown>;
  } catch {}
  const text = (key: string, fallback: string) => (typeof value[key] === "string" && String(value[key]).trim() ? String(value[key]).trim() : fallback);
  return {
    name: text("name", site.name),
    email: text("email", site.email),
    phone: text("phone", site.phone),
    phone2: typeof value.phone2 === "string" ? value.phone2.trim() : site.phone2,
    address: text("address", site.address),
    whatsapp: text("whatsapp", site.whatsapp).replace(/\D/g, "")
  };
}
