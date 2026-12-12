/** Para leer pedidos con la foto de cada línea: primera foto del producto o la del combo. */
export const itemImageInclude = {
  product: { select: { images: { select: { url: true }, orderBy: { position: "asc" as const }, take: 1 } } },
  combo: { select: { imageUrl: true } }
};

type WithImage = {
  previewUrl?: string | null;
  product?: { images: { url: string }[] } | null;
  combo?: { imageUrl: string | null } | null;
  name?: string;
};

/** Foto que se enseña junto a una línea del pedido (null = inicial del nombre). */
export function itemImage(item: WithImage): string | null {
  if (item.product?.images[0]?.url) return item.product.images[0].url;
  if (item.combo?.imageUrl) return item.combo.imageUrl;
  if (item.previewUrl) return item.previewUrl;
  if (item.name && /arma tu regalo|build your gift/i.test(item.name)) return "/hero/caja-regalo-hd.webp";
  return null;
}
