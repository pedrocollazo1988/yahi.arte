import type { LText } from "@/lib/i18n";

export const provinces: { name: LText; municipalities: LText[]; fee: number; days: number }[] = [
  { name: { es: "La Habana", en: "Havana" }, municipalities: [{ es: "Plaza de la Revolución", en: "Plaza de la Revolución" }, { es: "Vedado", en: "Vedado" }, { es: "Centro Habana", en: "Centro Habana" }, { es: "Miramar", en: "Miramar" }, { es: "Habana del Este", en: "Habana del Este" }], fee: 3, days: 1 },
  { name: { es: "Matanzas", en: "Matanzas" }, municipalities: [{ es: "Matanzas", en: "Matanzas" }, { es: "Varadero", en: "Varadero" }, { es: "Cárdenas", en: "Cárdenas" }], fee: 6, days: 2 },
  { name: { es: "Villa Clara", en: "Villa Clara" }, municipalities: [{ es: "Santa Clara", en: "Santa Clara" }, { es: "Sagua la Grande", en: "Sagua la Grande" }], fee: 8, days: 3 },
  { name: { es: "Camagüey", en: "Camagüey" }, municipalities: [{ es: "Camagüey", en: "Camagüey" }, { es: "Florida", en: "Florida" }], fee: 9, days: 3 },
  { name: { es: "Santiago de Cuba", en: "Santiago de Cuba" }, municipalities: [{ es: "Santiago de Cuba", en: "Santiago de Cuba" }, { es: "Palma Soriano", en: "Palma Soriano" }], fee: 10, days: 3 },
  { name: { es: "Pinar del Río", en: "Pinar del Río" }, municipalities: [{ es: "Pinar del Río", en: "Pinar del Río" }, { es: "Viñales", en: "Viñales" }], fee: 8, days: 2 }
];

export const blockedDates = ["2026-12-25", "2026-12-31", "2027-01-01", "2027-02-14"];
