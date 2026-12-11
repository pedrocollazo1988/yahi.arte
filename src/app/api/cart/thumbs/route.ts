import { NextResponse } from "next/server";
import { getStoreProducts } from "@/lib/store";
import { getStoreCombos } from "@/lib/content-store";

export const dynamic = "force-dynamic";

const BUILD_IMAGE = "/hero/caja-regalo-hd.webp";

// Miniaturas de las líneas del carrito: ?p=slug,slug&c=slug devuelve { "product:slug": url, "combo:slug": url }.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const list = (name: string) =>
    (url.searchParams.get(name) ?? "").split(",").map((slug) => slug.trim()).filter(Boolean).slice(0, 60);
  const productSlugs = list("p");
  const comboSlugs = list("c");
  const [products, combos] = await Promise.all([
    productSlugs.length ? getStoreProducts() : Promise.resolve([]),
    comboSlugs.length ? getStoreCombos() : Promise.resolve([])
  ]);
  const images: Record<string, string> = { "build:arma-tu-regalo": BUILD_IMAGE };
  for (const slug of productSlugs) {
    const image = products.find((row) => row.slug === slug)?.imageUrl;
    if (image) images[`product:${slug}`] = image;
  }
  for (const slug of comboSlugs) {
    const image = combos.find((row) => row.slug === slug)?.imageUrl;
    if (image) images[`combo:${slug}`] = image;
  }
  return NextResponse.json(images, { headers: { "Cache-Control": "public, max-age=300" } });
}
