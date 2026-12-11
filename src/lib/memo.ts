import "server-only";
import { revalidatePath as nextRevalidatePath } from "next/cache";

// Caché corta en memoria para las consultas que se repiten en cada visita (catálogo, categorías,
// secciones, zonas de entrega). Ahorra viajes a la base de datos de Hostinger. Al guardar algo en el
// panel se usa este revalidatePath, que vacía la caché, así los cambios se ven al momento.
const TTL_MS = 30_000;
const store = new Map<string, { at: number; value: Promise<unknown> }>();

export function memo<T>(key: string, load: () => Promise<T>, ttl = TTL_MS): Promise<T> {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttl) return hit.value as Promise<T>;
  const value = load();
  store.set(key, { at: Date.now(), value });
  value.catch(() => store.delete(key));
  return value;
}

export function clearMemo() {
  store.clear();
}

export function revalidatePath(...args: Parameters<typeof nextRevalidatePath>) {
  clearMemo();
  return nextRevalidatePath(...args);
}
