import { z } from "zod";
import type { Locale } from "@/lib/i18n";

// Validaciones compartidas por el navegador y el servidor: mismas reglas y mismos mensajes,
// en el idioma de la tienda. Cada formulario muestra el mensaje debajo de su campo.

type M = Record<string, { es: string; en: string }>;

const messages = {
  required: { es: "Este campo es obligatorio.", en: "This field is required." },
  name: { es: "Escribe tu nombre (entre 2 y 80 letras).", en: "Enter your name (2 to 80 characters)." },
  email: { es: "Escribe un correo válido, por ejemplo nombre@correo.com.", en: "Enter a valid email, e.g. name@mail.com." },
  phone: { es: "Escribe un teléfono válido (8 dígitos, con o sin +53).", en: "Enter a valid phone (8 digits, with or without +53)." },
  idCard: { es: "El carné de identidad tiene 11 dígitos y empieza por tu fecha de nacimiento (AAMMDD).", en: "The Cuban ID card number has 11 digits and starts with the birth date (YYMMDD)." },
  address: { es: "Escribe la dirección completa (calle, número y entre calles).", en: "Enter the full address." },
  zone: { es: "Elige la zona de entrega.", en: "Choose the delivery area." },
  date: { es: "Elige una fecha.", en: "Choose a date." },
  datePast: { es: "La fecha no puede ser anterior a hoy.", en: "The date cannot be in the past." },
  dateEarly: { es: "Necesitamos más tiempo para preparar tu pedido: elige una fecha posterior.", en: "We need more time to prepare your order: choose a later date." },
  dateBlocked: { es: "Ese día no trabajamos. Elige otra fecha.", en: "We are closed that day. Choose another date." },
  slot: { es: "Elige una franja horaria.", en: "Choose a time slot." },
  recipient: { es: "Escribe el nombre de quien recibe el regalo.", en: "Enter the recipient's name." },
  payment: { es: "Elige cómo vas a pagar.", en: "Choose a payment method." },
  notes: { es: "Máximo 500 caracteres.", en: "Maximum 500 characters." },
  card: { es: "La dedicatoria puede tener hasta 300 caracteres.", en: "The card message can be up to 300 characters." },
  password: { es: "La contraseña necesita al menos 8 caracteres, con letras y números.", en: "The password needs at least 8 characters, with letters and numbers." },
  passwordRequired: { es: "Escribe tu contraseña.", en: "Enter your password." },
  passwordMatch: { es: "Las contraseñas no coinciden.", en: "Passwords do not match." },
  terms: { es: "Debes aceptar las políticas para continuar.", en: "You must accept the policies to continue." },
  code: { es: "El código tiene 6 números.", en: "The code has 6 digits." },
  message: { es: "Escribe tu mensaje (al menos 10 caracteres).", en: "Write your message (at least 10 characters)." },
  guests: { es: "Indica cuántos invitados (1 o más).", en: "Enter the number of guests (1 or more)." },
  eventType: { es: "Elige el tipo de evento.", en: "Choose the event type." },
  place: { es: "Indica el lugar del evento.", en: "Enter the event venue." },
  type: { es: "Elige el tipo de cita.", en: "Choose the appointment type." },
  time: { es: "Elige una hora libre.", en: "Choose an available time." },
  file: { es: "Sube una imagen (JPG, PNG o WEBP) o un PDF de hasta 3,5 MB.", en: "Upload an image (JPG, PNG or WEBP) or a PDF up to 3.5 MB." }
} satisfies M;

export type MessageKey = keyof typeof messages;
export const msg = (key: MessageKey, locale: Locale) => messages[key][locale];

export const cleanPhone = (value: string) => value.replace(/[\s().-]/g, "");

/** Carné de identidad cubano: 11 dígitos; los 6 primeros son la fecha de nacimiento (AAMMDD) y el 7.º marca el siglo. */
export const cleanIdCard = (value: string) => value.replace(/\D/g, "");
export function isIdCard(value: string) {
  const ci = cleanIdCard(value);
  if (!/^\d{11}$/.test(value.trim().replace(/[\s-]/g, "")) || ci.length !== 11) return false;
  const yy = Number(ci.slice(0, 2));
  const mm = Number(ci.slice(2, 4));
  const dd = Number(ci.slice(4, 6));
  const centuryDigit = Number(ci[6]);
  const year = (centuryDigit === 9 ? 1800 : centuryDigit <= 5 ? 1900 : 2000) + yy;
  const date = new Date(Date.UTC(year, mm - 1, dd));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== mm - 1 || date.getUTCDate() !== dd) return false;
  return date.getTime() <= Date.now();
}
export const isPhone = (value: string) => /^\+?\d{8,15}$/.test(cleanPhone(value));
export const isEmailText = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
export const isStrongPassword = (value: string) => value.length >= 8 && /[A-Za-zÁÉÍÓÚáéíóúÑñ]/.test(value) && /\d/.test(value);

/** Hoy en Cuba como AAAA-MM-DD. */
export const todayCuba = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Havana" }).format(new Date());

export function addDays(ymd: string, days: number) {
  const date = new Date(`${ymd}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export type FieldErrors = Partial<Record<string, string>>;

export function issuesToErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

export type CheckoutRules = { earliest: string; blocked: string[]; requireSlot: boolean };

export function checkoutSchema(locale: Locale, rules: CheckoutRules) {
  const t = (key: MessageKey) => msg(key, locale);
  return z
    .object({
      name: z.string().trim().min(2, t("name")).max(80, t("name")),
      email: z.string().trim().refine(isEmailText, t("email")),
      phone: z.string().trim().refine(isPhone, t("phone")),
      idCard: z.string().trim().refine(isIdCard, t("idCard")),
      deposit: z.boolean().optional(),
      fulfillment: z.enum(["pickup", "delivery"]),
      zoneId: z.string().optional(),
      address: z.string().trim().max(300, t("address")).optional(),
      date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("date")),
      slot: z.string().optional(),
      orderType: z.enum(["forMe", "forGift", "fromAbroad"]),
      recipientName: z.string().trim().max(80).optional(),
      recipientPhone: z.string().trim().optional(),
      cardMessage: z.string().max(300, t("card")).optional(),
      notes: z.string().max(500, t("notes")).optional(),
      payment: z.string().min(2, t("payment")),
      terms: z.literal(true, { message: t("terms") })
    })
    .superRefine((data, ctx) => {
      if (data.fulfillment === "delivery") {
        if (!data.zoneId) ctx.addIssue({ code: "custom", path: ["zoneId"], message: t("zone") });
        if (!data.address || data.address.trim().length < 8) ctx.addIssue({ code: "custom", path: ["address"], message: t("address") });
      }
      if (data.date < todayCuba()) ctx.addIssue({ code: "custom", path: ["date"], message: t("datePast") });
      else if (data.date < rules.earliest) ctx.addIssue({ code: "custom", path: ["date"], message: t("dateEarly") });
      else if (rules.blocked.includes(data.date)) ctx.addIssue({ code: "custom", path: ["date"], message: t("dateBlocked") });
      if (rules.requireSlot && !data.slot) ctx.addIssue({ code: "custom", path: ["slot"], message: t("slot") });
      if (data.orderType !== "forMe" && (!data.recipientName || data.recipientName.trim().length < 2)) ctx.addIssue({ code: "custom", path: ["recipientName"], message: t("recipient") });
      if (data.recipientPhone && !isPhone(data.recipientPhone)) ctx.addIssue({ code: "custom", path: ["recipientPhone"], message: t("phone") });
    });
}

export function appointmentSchema(locale: Locale) {
  const t = (key: MessageKey) => msg(key, locale);
  return z.object({
    typeId: z.string().min(1, t("type")),
    kitId: z.string().optional(),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("date")),
    time: z.string().optional(),
    days: z.coerce.number().int().min(1).max(7).optional(),
    name: z.string().trim().min(2, t("name")).max(80, t("name")),
    email: z.string().trim().refine(isEmailText, t("email")),
    phone: z.string().trim().refine(isPhone, t("phone")),
    idCard: z.string().trim().refine(isIdCard, t("idCard")),
    deposit: z.boolean().optional(),
    notes: z.string().max(500, t("notes")).optional(),
    terms: z.literal(true, { message: t("terms") })
  });
}
