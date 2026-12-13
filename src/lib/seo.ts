import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n";
import { site } from "@/lib/site";

export const absolute = (path: string) => `${site.url}${path.startsWith("/") ? path : `/${path}`}`;

export function buildMetadata(opts: {
  title: string;
  description: string;
  locale: Locale;
  path: string;
  image?: string;
  noindex?: boolean;
}): Metadata {
  const { title, description, locale, path, image, noindex } = opts;
  const url = absolute(path);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: {
        es: absolute(path.replace(/^\/en/, "/es")),
        en: absolute(path.replace(/^\/es/, "/en")),
        "x-default": absolute(path.replace(/^\/en/, "/es"))
      }
    },
    openGraph: {
      title, description, url, siteName: site.name, locale: locale === "es" ? "es_CU" : "en_US", type: "website",
      images: [{ url: image ?? absolute("/opengraph-image"), width: 1200, height: 630, alt: site.name }]
    },
    twitter: { card: "summary_large_image", title, description, images: [image ?? absolute("/opengraph-image")] },
    robots: noindex || site.preview ? { index: false, follow: false } : { index: true, follow: true }
  };
}

export const jsonLdOrganization = () => ({
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": absolute("/#business"),
  name: site.name,
  description: "Regalos y decoración de eventos hechos a mano en Cuba.",
  url: site.url,
  telephone: site.phone,
  email: site.email,
  address: { "@type": "PostalAddress", addressLocality: site.locality, addressCountry: "CU" },
  image: absolute("/opengraph-image"),
  logo: absolute("/icon-512.png"),
  // Pedro (dic 2026): por ahora solo entregas y recogida en Artemisa.
  areaServed: { "@type": "City", name: site.locality, containedInPlace: { "@type": "Country", name: "Cuba" } },
  openingHours: "Mo-Sa 09:00-18:00",
  sameAs: [site.instagram, site.facebook],
  priceRange: "$$"
});

export const jsonLdWebsite = () => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: site.name,
  url: site.url,
  potentialAction: {
    "@type": "SearchAction",
    target: `${site.url}/es/catalogo?q={search_term_string}`,
    "query-input": "required name=search_term_string"
  }
});

export const jsonLdProduct = (p: {
  name: string; description: string; slug: string; price: number; stock: number; rating: number; reviews: number; code: string; locale?: "es" | "en";
}) => ({
  "@context": "https://schema.org",
  "@type": "Product",
  name: p.name,
  description: p.description,
  sku: p.code,
  brand: { "@type": "Brand", name: site.name },
  offers: {
    "@type": "Offer",
    priceCurrency: "USD",
    price: p.price,
    availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    url: absolute(`/${p.locale ?? "es"}/producto/${p.slug}`)
  },
  aggregateRating: p.reviews > 0 ? { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviews } : undefined
});

export const jsonLdBreadcrumb = (items: { name: string; path: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) }))
});

export const jsonLdFaq = (faqs: { q: string; a: string }[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
});

export const jsonLdService = (s: { name: string; description: string; slug: string; priceFrom: number; locale?: "es" | "en" }) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  name: s.name,
  description: s.description,
  provider: { "@type": "LocalBusiness", name: site.name, url: site.url },
  areaServed: "Cuba",
  url: absolute(`/${s.locale ?? "es"}/servicios/${s.slug}`),
  ...(s.priceFrom > 0 ? { offers: { "@type": "Offer", priceCurrency: "USD", price: s.priceFrom, availability: "https://schema.org/InStock" } } : {})
});
