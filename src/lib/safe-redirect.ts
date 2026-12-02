const MAX_LENGTH = 300;

// Solo rutas relativas del propio sitio. Rechaza "//host", barras invertidas y
// caracteres de control, que algunos navegadores normalizan a "//".
export function safeRelativePath(value: unknown): string {
  const raw = typeof value === "string" ? value.trim() : "";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "";
  if (raw.includes("\\") || /[\u0000-\u001f\u007f]/.test(raw)) return "";
  return raw.slice(0, MAX_LENGTH);
}
