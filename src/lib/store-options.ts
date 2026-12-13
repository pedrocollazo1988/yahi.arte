import "server-only";
import { memo } from "@/lib/memo";
import { prisma } from "@/lib/prisma";
import { getDeliveryOptions } from "@/lib/delivery";
import { normalizePersonalization, PERSONALIZATION_SETTING, type PersonalizationOptions } from "@/lib/personalization";

// Métodos de pago y formas de entrega que se ven en la tienda (Pedro, 11 dic 2026).
// Todo se activa y desactiva en el panel (Configuración → Pagos y entrega, o Pagos → Métodos):
// lo desactivado no sale en el carrito, ni en las políticas, preguntas frecuentes o pie de página.
// El código de cada pasarela se conserva; solo se oculta.

export type PublicMethod = { key: string; nameEs: string; nameEn: string; instructions: string };
export type StoreOptions = {
  methods: PublicMethod[];
  /** Hay recogida en el local activa. */
  pickup: boolean;
  /** Algún método en efectivo (contra entrega o en el local). */
  cash: boolean;
  /** Algún método que no es efectivo (transferencias, pasarelas, cripto…): piden comprobante. */
  online: boolean;
};

export const CASH_KEYS = new Set(["cash", "cash_store"]);
export const isCashMethod = (key: string) => CASH_KEYS.has(key);

/** Pago anticipado opcional (Pedro, 12 dic 2026): el cliente puede elegir abonar un % al reservar. */
export const DEPOSIT_SETTING = "anticipo";
export type DepositOption = { enabled: boolean; percent: number };
export function getDepositOption(): Promise<DepositOption> {
  return memo("anticipo", async () => {
    try {
      const row = await prisma.setting.findUnique({ where: { key: DEPOSIT_SETTING } });
      const value = (row?.value && typeof row.value === "object" ? row.value : {}) as Partial<DepositOption>;
      const percent = Math.max(5, Math.min(90, Math.round(Number(value.percent) || 25)));
      return { enabled: value.enabled !== false, percent };
    } catch {
      return { enabled: true, percent: 25 };
    }
  });
}
/** Compras de la tienda: el anticipo es OBLIGATORIO (Pedro, 13 dic 2026) mientras esté activo en el panel. */
export async function requiredDepositPercent() {
  const option = await getDepositOption();
  return option.enabled ? option.percent : 0;
}
/** Alquileres y eventos: % de anticipo si el cliente lo pide (0 si está desactivado). */
export async function depositPercentFor(wanted: unknown) {
  if (wanted !== true) return 0;
  const option = await getDepositOption();
  return option.enabled ? option.percent : 0;
}

export function getActivePaymentMethods(): Promise<PublicMethod[]> {
  return memo("pagos:activos", async () => {
    try {
      const rows = await prisma.paymentMethod.findMany({ where: { active: true }, orderBy: { position: "asc" } });
      return rows.map((row) => ({ key: row.key, nameEs: row.nameEs, nameEn: row.nameEn, instructions: row.instructions ?? "" }));
    } catch (error) {
      console.error("No se pudieron cargar los métodos de pago.", error);
      return [];
    }
  });
}

export async function getStoreOptions(): Promise<StoreOptions> {
  const [all, delivery] = await Promise.all([getActivePaymentMethods(), getDeliveryOptions()]);
  const pickup = Boolean(delivery.pickup);
  // Sin recogida, el efectivo en el local no se puede usar; sin envío, el contra entrega tampoco.
  const methods = all.filter((method) => !(method.key === "cash_store" && !pickup) && !(method.key === "cash" && delivery.zones.length === 0));
  return {
    methods,
    pickup,
    cash: methods.some((method) => isCashMethod(method.key)),
    online: methods.some((method) => !isCashMethod(method.key))
  };
}

const joinList = (items: string[], locale: "es" | "en") => {
  if (items.length <= 1) return items[0] ?? "";
  const last = items[items.length - 1];
  return `${items.slice(0, -1).join(", ")} ${locale === "es" ? "y" : "and"} ${last}`;
};

/** «Efectivo contra entrega» o «Transfermóvil, Zelle y efectivo contra entrega». */
export function methodsText(options: StoreOptions, locale: "es" | "en") {
  const names = options.methods.map((method, index) => {
    const name = locale === "es" ? method.nameEs : method.nameEn;
    return index > 0 && locale === "es" ? name.charAt(0).toLowerCase() + name.slice(1) : name;
  });
  if (!names.length) return locale === "es" ? "los métodos que te indicamos al confirmar el pedido" : "the methods we give you when confirming the order";
  return joinList(names, locale);
}

/** Frase corta para franjas y pie de página. */
export function paymentsShort(options: StoreOptions, locale: "es" | "en") {
  if (!options.online && options.cash) {
    if (options.pickup && options.methods.length > 1) return locale === "es" ? "Pagas en efectivo al recibir o al recoger" : "Pay cash on delivery or at pickup";
    return locale === "es" ? "Pagas en efectivo al recibir" : "Pay cash on delivery";
  }
  if (options.online && options.cash) return locale === "es" ? "Pagos locales, transferencia o efectivo" : "Local payments, transfer or cash";
  if (options.online) return locale === "es" ? "Pagos locales y por transferencia" : "Local and transfer payments";
  return locale === "es" ? "Pago al confirmar el pedido" : "Payment on order confirmation";
}

const MARK = /^(•\s*)?\[(!?)(pickup|online|cash)\]\s*/;

/**
 * Adapta un texto a lo que está activo:
 * - Una línea que empieza por «[pickup] », «[online] » o «[cash] » (también tras «• ») solo se muestra si eso está activo;
 *   con «[!pickup] », «[!online] » o «[!cash] », solo si NO lo está.
 * - {{pagos}} se cambia por la lista de métodos activos y {{pago-corto}} por la frase corta.
 */
export function adaptText(text: string, options: StoreOptions, locale: "es" | "en") {
  if (!text) return text;
  const blocks = text.split(/\n\s*\n/).map((block) =>
    block
      .split("\n")
      .filter((line) => {
        const found = line.trim().match(MARK);
        if (!found) return true;
        const on = options[found[3] as "pickup" | "online" | "cash"];
        return found[2] === "!" ? !on : on;
      })
      .map((line) => {
        const found = line.trim().match(MARK);
        return found ? `${found[1] ?? ""}${line.trim().slice(found[0].length)}` : line;
      })
      .join("\n")
  );
  return blocks
    .filter((block) => block.trim())
    .join("\n\n")
    .replaceAll("{{pagos}}", methodsText(options, locale))
    .replaceAll("{{pago-corto}}", paymentsShort(options, locale));
}

/** Listas de Color, Frase, Diseño y Temática que se ofrecen en productos, combos y regalos. */
export function getPersonalizationOptions(): Promise<PersonalizationOptions> {
  return memo("personalizacion", async () => {
    try {
      const row = await prisma.setting.findUnique({ where: { key: PERSONALIZATION_SETTING } });
      return normalizePersonalization(row?.value);
    } catch {
      return normalizePersonalization(null);
    }
  });
}
