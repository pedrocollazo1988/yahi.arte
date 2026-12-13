export const pageImages = {
  catalog: "/images/pages/catalogo.webp",
  combos: "/images/pages/combos.webp",
  services: "/images/pages/servicios.webp",
  portfolio: "/images/pages/portafolio.webp",
  blog: "/images/pages/blog.webp",
  about: "/images/pages/sobre.webp",
  contact: "/images/pages/contacto.webp"
} as const;

export type PageImageKey = keyof typeof pageImages;

export const pageImage = (key: PageImageKey) => pageImages[key];

const serviceFallbacks: Record<string, string> = {
  bodas: pageImages.services,
  quinceaneros: pageImages.portfolio,
  cumpleanos: pageImages.catalog,
  "bautizos-y-baby-showers": pageImages.combos,
  "baby-shower": pageImages.combos,
  sorpresa: pageImages.catalog,
  catering: pageImages.about,
  graduaciones: pageImages.portfolio,
  "eventos-corporativos": pageImages.services
};

export const serviceImage = (slug: string, index = 0) =>
  serviceFallbacks[slug] ?? Object.values(pageImages)[index % Object.values(pageImages).length];

export const postFallbackImage = (index = 0) =>
  [pageImages.blog, pageImages.about, pageImages.catalog][index % 3];

export const portfolioFallbackImage = (index = 0) =>
  [pageImages.portfolio, pageImages.services, pageImages.combos][index % 3];
