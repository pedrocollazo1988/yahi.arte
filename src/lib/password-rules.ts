export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;

export type PasswordLevel = "debil" | "fuerte" | "robusta";

export type PasswordReason =
  | "short"
  | "long"
  | "common"
  | "context"
  | "repetitive"
  | "sequence"
  | "predictable"
  | "breached";

export type PasswordEvaluation = {
  ok: boolean;
  level: PasswordLevel;
  score: 0 | 1 | 2;
  reasons: PasswordReason[];
  entropy: number;
};

// NIST SP 800-63B-4 pide comparar contra contraseñas comunes y palabras del contexto.
// Esta lista es un complemento local; el servidor además consulta HIBP por k-anonimato.
const COMMON_PASSWORDS = new Set([
  "123456", "1234567", "12345678", "123456789", "1234567890", "12345678910",
  "password", "password1", "password12", "password123", "password1234",
  "qwerty", "qwerty123", "qwertyuiop", "abc123", "abcd1234", "abcdef",
  "111111", "000000", "121212", "123123", "654321", "666666", "696969",
  "iloveyou", "admin", "admin123", "administrator", "welcome", "welcome1",
  "monkey", "dragon", "sunshine", "princess", "football", "baseball",
  "letmein", "trustno1", "master", "shadow", "superman", "batman",
  "michael", "jennifer", "jordan", "harley", "ranger", "buster",
  "soccer", "hockey", "killer", "george", "sexy", "andrew", "charlie",
  "thomas", "robert", "daniel", "matthew", "joshua", "amanda", "ashley",
  "nicole", "jessica", "hannah", "samantha", "melissa", "michelle",
  "contraseña", "contrasena", "clave", "clave123", "hola", "hola123",
  "amor", "amor123", "cuba", "cuba123", "habana", "habana123",
  "yahi", "yahi123", "yahiarte", "yahi-arte", "arte123", "regalo",
  "regalo123", "flores", "flores123", "cumpleanos", "felizcumpleanos",
  "navidad", "navidad123", "verano", "invierno", "enero", "febrero",
  "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre",
  "octubre", "noviembre", "diciembre", "lunes", "martes", "miercoles",
  "jueves", "viernes", "sabado", "domingo", "espana", "mexico",
  "argentina", "colombia", "chile", "peru", "venezuela", "dominican",
  "computer", "internet", "samsung", "iphone", "google", "facebook",
  "instagram", "whatsapp", "tiktok", "youtube", "correo", "usuario",
  "prueba", "test", "test123", "demo", "demo123", "temporal", "temporal123",
  "cambiar", "cambiar123", "seguridad", "seguridad123", "cuenta", "cuenta123"
]);

const CONTEXT_WORDS = ["yahi", "yahiarte", "yahi-arte", "yahi.arte", "yahi@arte"];

// Secuencias de teclado y alfabeto que un atacante prueba primero.
const SEQUENCES = [
  "abcdefghijklmnopqrstuvwxyz",
  "0123456789",
  "qwertyuiop",
  "asdfghjkl",
  "zxcvbnm"
];

function normalize(value: string) {
  return value.normalize("NFKC").toLowerCase();
}

function charsetSize(password: string) {
  let size = 0;
  if (/[a-z]/.test(password)) size += 26;
  if (/[A-Z]/.test(password)) size += 26;
  if (/[0-9]/.test(password)) size += 10;
  if (/[^a-zA-Z0-9]/.test(password)) size += 33;
  return size || 1;
}

function hasSequence(value: string) {
  const lower = normalize(value);
  for (const sequence of SEQUENCES) {
    const reversed = [...sequence].reverse().join("");
    for (let i = 0; i + 4 <= sequence.length; i += 1) {
      if (lower.includes(sequence.slice(i, i + 4)) || lower.includes(reversed.slice(i, i + 4))) {
        return true;
      }
    }
  }
  return false;
}

function hasRepetition(value: string) {
  if (/(.)\1{3,}/.test(value)) return true;
  // "abcabcabc": un patrón corto repetido tres veces o más.
  return /^(.{1,6})\1{2,}$/.test(normalize(value));
}

function contextValues(context?: { email?: string; name?: string }) {
  const values = new Set(CONTEXT_WORDS);
  const email = context?.email?.trim().toLowerCase();
  if (email?.includes("@")) {
    const [local] = email.split("@");
    if (local && local.length >= 4) values.add(local);
  }
  const name = context?.name?.trim().toLowerCase();
  if (name && name.length >= 4) {
    values.add(name);
    for (const part of name.split(/\s+/)) {
      if (part.length >= 4) values.add(part);
    }
  }
  return [...values].filter((value) => value.length >= 4);
}

export function evaluatePassword(
  password: string,
  context?: { email?: string; name?: string }
): PasswordEvaluation {
  const reasons: PasswordReason[] = [];
  const length = [...password].length;
  const normalized = normalize(password);
  const charset = charsetSize(password);
  let entropy = length * Math.log2(charset);

  if (length < PASSWORD_MIN_LENGTH) reasons.push("short");
  if (length > PASSWORD_MAX_LENGTH) reasons.push("long");

  if (COMMON_PASSWORDS.has(normalized)) reasons.push("common");
  const contextWords = contextValues(context);
  if (contextWords.some((word) => normalized.includes(word))) reasons.push("context");

  if (hasRepetition(password)) {
    reasons.push("repetitive");
    entropy = Math.min(entropy, 20);
  }
  if (hasSequence(password)) {
    reasons.push("sequence");
    entropy = Math.min(entropy, 35);
  }

  const uniqueRatio = new Set(password).size / Math.max(length, 1);
  if (length >= PASSWORD_MIN_LENGTH && uniqueRatio < 0.4) {
    reasons.push("predictable");
    entropy = Math.min(entropy, 40);
  }

  const blocking = reasons.some((reason) =>
    ["short", "long", "common", "context", "repetitive", "sequence", "predictable"].includes(reason)
  );

  let level: PasswordLevel = "debil";
  let score: 0 | 1 | 2 = 0;
  if (!blocking && entropy >= 60) {
    level = entropy >= 80 ? "robusta" : "fuerte";
    score = entropy >= 80 ? 2 : 1;
  }

  return { ok: level !== "debil", level, score, reasons, entropy: Math.round(entropy) };
}
