import { products } from "@/data";
import { getSiteSection } from "@/lib/content-store";
import { pick, type Locale } from "@/lib/i18n";

// Opciones de «Arma tu regalo». Las usa la página y también el servidor para recalcular el precio
// del regalo armado al confirmar el pedido, así el navegador no decide el importe.

type Raw = { id?: string; nameEs?: string; nameEn?: string; labelEs?: string; labelEn?: string; price?: number; visible?: boolean };
export type BuilderOption = { id: string; name: string; price: number };

const label = (item: Raw, locale: Locale) =>
  locale === "es"
    ? item.nameEs || item.labelEs || item.nameEn || item.labelEn || ""
    : item.nameEn || item.labelEn || item.nameEs || item.labelEs || "";

const visible = (item: Raw) => item.visible !== false && item.id && (item.nameEs || item.nameEn || item.labelEs || item.labelEn);

export async function getBuilderOptions(locale: Locale) {
  const builder = await getSiteSection("build-gift", "builder");
  const configuredBases = Array.isArray(builder?.settings.bases) ? (builder.settings.bases as Raw[]) : [];
  const configuredExtras = Array.isArray(builder?.settings.extras) ? (builder.settings.extras as Raw[]) : [];
  const bases: BuilderOption[] = configuredBases.filter(visible).map((item) => ({ id: String(item.id), name: label(item, locale), price: Number(item.price) || 0 }));
  const extras: BuilderOption[] = configuredExtras.filter(visible).map((item) => ({ id: String(item.id), name: label(item, locale), price: Number(item.price) || 0 }));
  return {
    bases: bases.length ? bases : [
      { id: "box", name: locale === "es" ? "Caja clásica" : "Classic box", price: 12 },
      { id: "basket", name: locale === "es" ? "Cesta de mimbre" : "Wicker basket", price: 18 },
      { id: "premium", name: locale === "es" ? "Box premium" : "Premium box", price: 25 }
    ],
    extras: extras.length ? extras : products.map((p) => ({ id: p.id, name: pick(p.name, locale), price: p.price }))
  };
}
