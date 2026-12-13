// Opciones que el cliente elige en la ficha de productos, combos y regalos (Pedro, 12 dic 2026):
// Color, Frase, Diseño y Temática. Las listas se editan en Panel → Configuración (Setting "personalizacion").

export type PersonalizationOptions = { colors: string[]; phrases: string[]; designs: string[]; themes: string[] };
export type PersonalizationChoice = { color: string; phrase: string; customPhrase: string; design: string; theme: string };

export const PERSONALIZATION_SETTING = "personalizacion";
/** Valor especial de «Frase» que abre el campo para escribirla. */
export const OWN_PHRASE = "__propia__";

export const defaultPersonalization: PersonalizationOptions = {
  colors: ["Rosa", "Fucsia", "Blanco", "Lila", "Rojo", "Azul", "Dorado", "Plateado", "Multicolor"],
  phrases: ["Feliz cumpleaños", "Te quiero", "Felices 15", "Feliz día, mamá", "Bienvenido, bebé", "Felicidades", "Gracias por todo", "Para ti, con amor"],
  designs: ["Clásico", "Floral", "Romántico", "Minimalista", "Elegante", "Infantil", "Rústico"],
  themes: ["Cumpleaños", "Quinces", "Baby shower", "Amor y aniversario", "Día de las Madres", "Graduación", "Sorpresa", "Navidad"]
};

export const emptyChoice: PersonalizationChoice = { color: "", phrase: "", customPhrase: "", design: "", theme: "" };

const list = (value: unknown, fallback: string[]) => {
  const items = Array.isArray(value) ? value : typeof value === "string" ? value.split("\n") : [];
  const clean = items.map((item) => String(item).trim().slice(0, 60)).filter(Boolean).slice(0, 30);
  return clean.length ? Array.from(new Set(clean)) : fallback;
};

export function normalizePersonalization(value: unknown): PersonalizationOptions {
  const raw = (value && typeof value === "object" ? value : {}) as Record<string, unknown>;
  return {
    colors: list(raw.colors, defaultPersonalization.colors),
    phrases: list(raw.phrases, defaultPersonalization.phrases),
    designs: list(raw.designs, defaultPersonalization.designs),
    themes: list(raw.themes, defaultPersonalization.themes)
  };
}

/** Frase final elegida (de la lista o escrita por el cliente). */
export const chosenPhrase = (choice: PersonalizationChoice) => (choice.phrase === OWN_PHRASE ? choice.customPhrase.trim() : choice.phrase);

/** Texto que viaja con la línea del carrito y llega al pedido y al ticket. */
export function personalizationNote(choice: PersonalizationChoice) {
  const phrase = chosenPhrase(choice);
  return [
    choice.color && `Color: ${choice.color}`,
    phrase && `Frase: «${phrase}»`,
    choice.design && `Diseño: ${choice.design}`,
    choice.theme && `Temática: ${choice.theme}`
  ].filter(Boolean).join(" · ");
}
