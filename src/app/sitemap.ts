import type { MetadataRoute } from "next";
import { combos, guides, policies, products, services } from "@/data";
import { site } from "@/lib/site";

const paths = [
  "", "/catalogo", "/combos", "/ofertas", "/servicios", "/portafolio", "/sobre",
  "/contacto", "/faq", "/regalo-ideal", "/arma-tu-regalo", "/solicitar-evento",
  "/guias", "/politicas"
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];
  for (const path of paths) {
    for (const locale of ["es", "en"] as const) {
      entries.push({
        url: `${site.url}/${locale}${path}`,
        lastModified: new Date("2026-12-01"),
        changeFrequency: path === "" || path === "/catalogo" ? "daily" : "weekly",
        priority: path === "" ? 1 : 0.7,
        alternates: { languages: { es: `${site.url}/es${path}`, en: `${site.url}/en${path}` } }
      });
    }
  }
  for (const product of products) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/producto/${product.slug}`, lastModified: new Date(product.createdAt), changeFrequency: "weekly", priority: 0.8 });
    }
  }
  for (const service of services) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/servicios/${service.slug}`, lastModified: new Date("2026-12-01"), changeFrequency: "monthly", priority: 0.8 });
    }
  }
  for (const policy of policies) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/politicas/${policy.slug}`, lastModified: new Date(policy.updated), changeFrequency: "yearly", priority: 0.3 });
    }
  }
  for (const guide of guides) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/guias/${guide.slug}`, lastModified: new Date(guide.date), changeFrequency: "monthly", priority: 0.6 });
    }
  }
  for (const combo of combos) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/combos#${combo.slug}`, lastModified: new Date("2026-12-01"), changeFrequency: "weekly", priority: 0.6 });
    }
  }
  return entries;
}
