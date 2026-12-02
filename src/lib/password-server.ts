import "server-only";

import { createHash } from "node:crypto";
import bcrypt from "bcryptjs";
import { evaluatePassword, type PasswordEvaluation } from "@/lib/password-rules";

const BCRYPT_COST = 12;

// bcrypt solo usa los primeros 72 bytes. Se pre-hashea con SHA-256 para aceptar
// frases largas sin truncarlas (ASVS 6.2.8) y se pasa en base64 para evitar NUL.
export function prehashPassword(password: string) {
  return createHash("sha256").update(password.normalize("NFC")).digest("base64");
}

export function hashPassword(password: string) {
  return bcrypt.hash(prehashPassword(password), BCRYPT_COST);
}

export function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(prehashPassword(password), hash);
}

export const DUMMY_PASSWORD_HASH = "$2b$12$gf2gPf8TaIxemkkO2eBmjeS/0jd/ETOPk8qzPKNR3Fv.fB5GVcuOu";

// HIBP con k-anonimato: solo se envía el prefijo de 5 caracteres del SHA-1.
// Si el servicio no responde se continúa (fail-open) y queda el aviso en logs.
export async function isBreachedPassword(password: string) {
  const sha1 = createHash("sha1").update(password.normalize("NFC")).digest("hex").toUpperCase();
  const prefix = sha1.slice(0, 5);
  const suffix = sha1.slice(5);
  try {
    const response = await fetch(`https://api.pwnedpasswords.com/range/${prefix}`, {
      headers: { "Add-Padding": "true" },
      signal: AbortSignal.timeout(1500),
      cache: "no-store"
    });
    if (!response.ok) {
      console.warn(`[password] HIBP respondió ${response.status}; se omite la comprobación.`);
      return false;
    }
    const body = await response.text();
    return body.split("\n").some((line) => {
      const [hashSuffix, count] = line.split(":");
      return hashSuffix?.trim().toUpperCase() === suffix && Number(count?.trim()) > 0;
    });
  } catch (error) {
    console.warn("[password] No se pudo consultar HIBP; se omite la comprobación.", error);
    return false;
  }
}

export type PasswordValidation =
  | { ok: true; evaluation: PasswordEvaluation }
  | { ok: false; evaluation: PasswordEvaluation; reason: "weak" | "breached" };

export async function validateNewPassword(
  password: string,
  context?: { email?: string; name?: string }
): Promise<PasswordValidation> {
  const evaluation = evaluatePassword(password, context);
  if (!evaluation.ok) return { ok: false, evaluation, reason: "weak" };

  if (await isBreachedPassword(password)) {
    return {
      ok: false,
      reason: "breached",
      evaluation: {
        ...evaluation,
        ok: false,
        level: "debil",
        score: 0,
        reasons: [...evaluation.reasons, "breached"]
      }
    };
  }

  return { ok: true, evaluation };
}
