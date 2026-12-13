import { memo } from "@/lib/memo";
import { cache } from "react";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { categories as fallbackCategories, products as fallbackProducts, type Product } from "@/data";
import type { LText } from "@/lib/i18n";

const productInclude = {
  category: { select: { slug: true, nameEs: true, nameEn: true } },
  images: { orderBy: { position: "asc" }, select: { url: true, alt: true } },
  occasions: { select: { occasion: { select: { slug: true } } } },
  recipients: { select: { recipient: { select: { slug: true } } } },
  tags: { select: { tag: { select: { nameEs: true, nameEn: true } } } },
  personalizations: { select: { type: true } },
  // Estrellas solo con reseñas aprobadas que dejó un cliente real desde su cuenta.
  reviews: { where: { status: "approved", customerId: { not: null } }, select: { rating: true } }
} as const;

type ProductRow = Prisma.ProductGetPayload<{ include: typeof productInclude }>;

const text = (es: string, en?: string | null): LText => ({ es, en: en?.trim() || es });
const staticBySlug = new Map(fallbackProducts.map((product) => [product.slug, product]));
const staticCategories = new Map(fallbackCategories.map((category) => [category.slug, category]));

function mapProduct(row: ProductRow): Product {
  const base = staticBySlug.get(row.slug);
  const ratings = row.reviews.map((review) => review.rating);
  const rating = ratings.length ? Math.round((ratings.reduce((sum, value) => sum + value, 0) / ratings.length) * 10) / 10 : 0;
  const category = staticCategories.get(row.category.slug);

  return {
    id: base?.id ?? row.id,
    slug: row.slug,
    code: row.sku,
    name: text(row.nameEs, row.nameEn),
    short: text(row.shortEs, row.shortEn),
    description: text(row.descriptionEs, row.descriptionEn),
    price: Number(row.priceUsd),
    compareAt: row.compareAtUsd ? Number(row.compareAtUsd) : undefined,
    stock: row.stock,
    category: row.category.slug,
    occasions: row.occasions.map((item) => item.occasion.slug),
    recipients: row.recipients.map((item) => item.recipient.slug),
    tags: row.tags.flatMap((item) => [item.tag.nameEs, item.tag.nameEn]),
    rating,
    reviews: ratings.length,
    icon: base?.icon ?? category?.icon ?? "gift",
    tone: base?.tone ?? category?.tone ?? "sand",
    prepDays: row.prepDays,
    measures: text(row.measures ?? base?.measures.es ?? "", row.measures ?? base?.measures.en ?? ""),
    contents: text(row.contents ?? base?.contents.es ?? "", row.contents ?? base?.contents.en ?? ""),
    createdAt: row.createdAt.toISOString(),
    personalization: row.personalizations.length ? row.personalizations.map((item) => item.type) : base?.personalization,
    imageUrl: row.images[0]?.url,
    images: row.images.map((image) => ({ url: image.url, alt: image.alt })),
    videoUrl: row.videoUrl
  };
}

export const getStoreProducts = cache(() => memo("products", async (): Promise<Product[]> => {
  try {
    const rows = await prisma.product.findMany({
      where: { status: "ACTIVE", deletedAt: null },
      orderBy: { createdAt: "desc" },
      include: productInclude
    });
    return rows.map(mapProduct).filter(isComplete);
  } catch (error) {
    console.error("No se pudo cargar el catálogo desde la base de datos.", error);
    return fallbackProducts.map((product) => ({ ...product, rating: 0, reviews: 0 })).filter(isComplete);
  }
}));

/**
 * Pedro (12 dic 2026): en la tienda no salen productos sin foto ni información.
 * Se exige al menos una foto, nombre, precio y una descripción (corta o larga) con algo de texto.
 * Siguen en el panel para completarlos; al añadir la foto y el texto aparecen solos.
 */
export function isComplete(product: Product) {
  const info = `${product.short.es} ${product.description.es}`.replace(/\s+/g, " ").trim();
  return Boolean(product.imageUrl?.trim()) && product.name.es.trim().length > 1 && product.price > 0 && info.length >= 15;
}

export const getStoreCategories = cache(() => memo("categories", async () => {
  try {
    // Solo categorías con al menos un producto visible en la tienda (Pedro, 12 dic 2026).
    const [rows, products] = await Promise.all([
      prisma.category.findMany({
        where: { deletedAt: null },
        orderBy: [{ position: "asc" }, { nameEs: "asc" }],
        select: { slug: true, nameEs: true, nameEn: true }
      }),
      getStoreProducts()
    ]);
    const used = new Set(products.map((product) => product.category));
    return rows.filter((row) => used.has(row.slug)).map((row) => {
      const base = staticCategories.get(row.slug);
      return {
        slug: row.slug,
        name: text(row.nameEs, row.nameEn),
        icon: base?.icon ?? "gift",
        tone: base?.tone ?? "sand"
      };
    });
  } catch (error) {
    console.error("No se pudieron cargar las categorías desde la base de datos.", error);
    return fallbackCategories;
  }
}));

export async function getStoreProduct(slug: string) {
  const products = await getStoreProducts();
  return products.find((product) => product.slug === slug);
}
