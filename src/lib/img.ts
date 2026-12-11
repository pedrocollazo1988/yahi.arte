// Fotos propias servidas por el optimizador de Next (AVIF/WebP al tamaño justo)
// sin cambiar el <img> ni sus clases. Las URL externas, SVG y data: se dejan tal cual.
const WIDTHS = [384, 640, 750, 828, 1080, 1200, 1920];

function optimizable(src: string | undefined | null): src is string {
  if (!src || !src.startsWith("/") || src.startsWith("//") || src.startsWith("/_next/")) return false;
  const path = src.split("?")[0].toLowerCase();
  return !path.endsWith(".svg") && !path.endsWith(".gif") && !src.includes("?");
}

const url = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

/** Atributos src/srcSet/sizes para un <img>. maxWidth limita el tamaño más grande que se pide. */
export function imgProps(src: string | undefined | null, sizes = "100vw", maxWidth = 1920) {
  if (!optimizable(src)) return { src: src ?? undefined };
  const widths = WIDTHS.filter((w) => w <= maxWidth);
  return {
    src: url(src, widths[widths.length - 1] >= 828 ? 828 : widths[widths.length - 1]),
    srcSet: widths.map((w) => `${url(src, w)} ${w}w`).join(", "),
    sizes,
    decoding: "async" as const
  };
}
