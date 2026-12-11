// Fotos propias servidas por el optimizador de Next (AVIF/WebP al tamaño justo)
// sin cambiar el <img> ni sus clases. Las URL externas, SVG y data: se dejan tal cual.
const WIDTHS = [384, 640, 750, 828, 1080, 1200, 1920];

function optimizable(src: string | undefined | null): src is string {
  if (!src || !src.startsWith("/") || src.startsWith("//") || src.startsWith("/_next/")) return false;
  const path = src.split("?")[0].toLowerCase();
  return !path.endsWith(".svg") && !path.endsWith(".gif") && !src.includes("?");
}

const url = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&w=${w}&q=75`;

const BLANK = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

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

/**
 * Igual que imgProps, pero la foto no se pide hasta que se acerca a la pantalla
 * (lo hace components/deferred-images.tsx). Solo para fotos que no se ven al entrar.
 */
export function deferredImgProps(src: string | undefined | null, sizes = "100vw", maxWidth = 1920) {
  const props = imgProps(src, sizes, maxWidth);
  if (!props.src) return props;
  return {
    src: BLANK,
    "data-defer-src": props.src,
    "data-defer-srcset": "srcSet" in props ? props.srcSet : undefined,
    sizes: "sizes" in props ? props.sizes : undefined,
    decoding: "async" as const
  };
}
