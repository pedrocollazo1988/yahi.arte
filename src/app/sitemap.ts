import type { MetadataRoute } from "next";
import { guides, occasions, policies } from "@/data";
import { occasionPages } from "@/data/ocasiones";
import { site } from "@/lib/site";
import { getStorePosts, getStoreServices, isPageEnabled } from "@/lib/content-store";
import { getStoreProducts } from "@/lib/store";

const paths = [
  "", "/catalogo", "/combos", "/ofertas", "/servicios", "/portafolio", "/sobre",
  "/contacto", "/faq", "/regalo-ideal", "/arma-tu-regalo", "/solicitar-evento",
  "/guias", "/politicas", "/blog", "/tarjeta-regalo"
];

export const dynamic = "force-dynamic";

const alt = (path: string) => ({ languages: { es: `${site.url}/es${path}`, en: `${site.url}/en${path}`, "x-default": `${site.url}/es${path}` } });

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  const [posts, services, products, combosEnabled, servicesEnabled, portfolioEnabled, blogEnabled] = await Promise.all([
    getStorePosts(),
    getStoreServices(),
    getStoreProducts(),
    isPageEnabled("combos"),
    isPageEnabled("services"),
    isPageEnabled("portfolio"),
    isPageEnabled("blog")
  ]);
  const enabled: Record<string, boolean> = { "/combos": combosEnabled, "/servicios": servicesEnabled, "/portafolio": portfolioEnabled, "/blog": blogEnabled };
  for (const path of paths) {
    if (enabled[path] === false) continue;
    for (const locale of ["es", "en"] as const) {
      entries.push({
        url: `${site.url}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" || path === "/catalogo" ? "daily" : "weekly",
        priority: path === "" ? 1 : 0.7,
        alternates: { languages: { es: `${site.url}/es${path}`, en: `${site.url}/en${path}`, "x-default": `${site.url}/es${path}` } }
      });
    }
  }
  for (const occasion of occasions.filter((o) => occasionPages[o.slug])) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/regalos/${occasion.slug}`, lastModified: new Date("2026-12-11"), changeFrequency: "weekly", priority: 0.8, alternates: alt(`/regalos/${occasion.slug}`) });
    }
  }
  for (const product of products) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/producto/${product.slug}`, lastModified: new Date(product.createdAt), changeFrequency: "weekly", priority: 0.8, alternates: alt(`/producto/${product.slug}`) });
    }
  }
  if (servicesEnabled) {
    for (const service of services) {
      for (const locale of ["es", "en"] as const) {
        entries.push({ url: `${site.url}/${locale}/servicios/${service.slug}`, lastModified: new Date("2026-12-01"), changeFrequency: "monthly", priority: 0.8, alternates: { languages: { es: `${site.url}/es/servicios/${service.slug}`, en: `${site.url}/en/servicios/${service.slug}`, "x-default": `${site.url}/es/servicios/${service.slug}` } } });
      }
    }
  }
  for (const policy of policies) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/politicas/${policy.slug}`, lastModified: new Date(policy.updated), changeFrequency: "yearly", priority: 0.3, alternates: alt(`/politicas/${policy.slug}`) });
    }
  }
  for (const guide of guides) {
    for (const locale of ["es", "en"] as const) {
      entries.push({ url: `${site.url}/${locale}/guias/${guide.slug}`, lastModified: new Date(guide.date), changeFrequency: "monthly", priority: 0.6, alternates: alt(`/guias/${guide.slug}`) });
    }
  }
  if (blogEnabled) {
    for (const post of posts) {
      for (const locale of ["es", "en"] as const) {
        entries.push({ url: `${site.url}/${locale}/blog/${post.slug}`, lastModified: post.updatedAt, changeFrequency: "monthly", priority: 0.6 });
      }
    }
  }
  return entries;
}
