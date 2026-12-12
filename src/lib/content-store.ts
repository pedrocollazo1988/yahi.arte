import { memo } from "@/lib/memo";
import { cache } from "react";
import { prisma } from "@/lib/prisma";
import {
  combos as fallbackCombos,
  guides as fallbackGuides,
  portfolio as fallbackPortfolio,
  services as fallbackServices,
  type Combo,
  type IconName,
  type PortfolioItem,
  type Service,
  type Tone
} from "@/data";
import { getLiveGoogleReviews, getCachedGoogleReviews, type GoogleReviewsResult } from "@/lib/google-reviews";
import {
  defaultSections,
  type ContentPageKey,
  type SiteSectionSeed
} from "@/lib/site-content";
import type { LText, Locale } from "@/lib/i18n";

const text = (es?: string | null, en?: string | null): LText => ({ es: es?.trim() || "", en: en?.trim() || es?.trim() || "" });
const jsonText = (value: unknown): LText[] => {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return text(item, item);
      if (item && typeof item === "object") {
        const record = item as Record<string, unknown>;
        return text(String(record.es ?? record.textEs ?? ""), String(record.en ?? record.textEn ?? ""));
      }
      return text("", "");
    })
    .filter((item) => item.es || item.en);
};

export type SiteSection = {
  id: string | null;
  pageKey: string;
  sectionKey: string;
  eyebrow: LText;
  title: LText;
  text: LText;
  ctaLabel: LText;
  ctaHref: string;
  imageUrl: string | null;
  settings: Record<string, unknown>;
  position: number;
  visible: boolean;
  isDefault: boolean;
};

function mergeSection(row: SiteSectionSeed | null, stored: {
  id: string;
  pageKey: string;
  sectionKey: string;
  eyebrowEs: string | null;
  eyebrowEn: string | null;
  titleEs: string | null;
  titleEn: string | null;
  textEs: string | null;
  textEn: string | null;
  ctaLabelEs: string | null;
  ctaLabelEn: string | null;
  ctaHref: string | null;
  imageUrl: string | null;
  settings: unknown;
  position: number;
  visible: boolean;
} | null): SiteSection {
  const base = row ?? stored;
  if (!base) throw new Error("Sección vacía");
  const storedSettings = (stored?.settings && typeof stored.settings === "object" ? stored.settings : {}) as Record<string, unknown>;
  const baseSettings = (row?.settings ?? {}) as Record<string, unknown>;
  return {
    id: stored?.id ?? null,
    pageKey: stored?.pageKey ?? row!.pageKey,
    sectionKey: stored?.sectionKey ?? row!.sectionKey,
    eyebrow: text(stored?.eyebrowEs ?? row?.eyebrowEs, stored?.eyebrowEn ?? row?.eyebrowEn),
    title: text(stored?.titleEs ?? row?.titleEs, stored?.titleEn ?? row?.titleEn),
    text: text(stored?.textEs ?? row?.textEs, stored?.textEn ?? row?.textEn),
    ctaLabel: text(stored?.ctaLabelEs ?? row?.ctaLabelEs, stored?.ctaLabelEn ?? row?.ctaLabelEn),
    ctaHref: stored?.ctaHref ?? row?.ctaHref ?? "",
    imageUrl: stored?.imageUrl ?? row?.imageUrl ?? null,
    settings: { ...baseSettings, ...storedSettings },
    position: stored?.position ?? row?.position ?? 0,
    visible: stored?.visible ?? row?.visible ?? true,
    isDefault: !stored
  };
}

export const getSiteSections = cache((pageKey: ContentPageKey): Promise<SiteSection[]> => memo(`sections:${pageKey}`, async (): Promise<SiteSection[]> => {
  const defaults = defaultSections.filter((section) => section.pageKey === pageKey);
  let stored: Awaited<ReturnType<typeof prisma.siteSection.findMany>> = [];
  try {
    stored = await prisma.siteSection.findMany({ where: { pageKey }, orderBy: [{ position: "asc" }, { createdAt: "asc" }] });
  } catch (error) {
    console.error(`No se pudieron cargar las secciones de ${pageKey}.`, error);
  }

  const byKey = new Map(stored.map((row) => [row.sectionKey, row]));
  const merged = defaults.map((row) => mergeSection(row, byKey.get(row.sectionKey) ?? null));
  const known = new Set(defaults.map((row) => row.sectionKey));
  for (const row of stored) {
    if (!known.has(row.sectionKey)) merged.push(mergeSection(null, row));
  }
  return merged.sort((a, b) => a.position - b.position);
}));

export const getSiteSection = cache(async (pageKey: ContentPageKey, sectionKey: string) => {
  const sections = await getSiteSections(pageKey);
  return sections.find((section) => section.sectionKey === sectionKey) ?? null;
});

export async function isPageEnabled(pageKey: ContentPageKey) {
  if (pageKey === "home") return true;
  const section = await getSiteSection(pageKey, "page");
  return section ? section.visible : true;
}

export function getHiddenPublicPaths() {
  return memo("hidden-paths", hiddenPublicPaths);
}

async function hiddenPublicPaths() {
  const routes = {
    catalog: "/catalogo",
    combos: "/combos",
    services: "/servicios",
    portfolio: "/portafolio",
    blog: "/blog",
    contact: "/contacto",
    about: "/sobre",
    faq: "/faq",
    offers: "/ofertas",
    giftfinder: "/regalo-ideal",
    event: "/solicitar-evento",
    "build-gift": "/arma-tu-regalo"
  } as const;
  const hidden: string[] = [];
  for (const page of Object.keys(routes) as (keyof typeof routes)[]) {
    if (!(await isPageEnabled(page))) hidden.push(routes[page]);
  }
  return hidden;
}

export const getStoreServices = cache(async (): Promise<Service[]> => {
  try {
    const rows = await prisma.service.findMany({
      where: { visible: true },
      orderBy: [{ position: "asc" }, { nameEs: "asc" }]
    });
    return rows.map((row, index) => {
      const base = fallbackServices.find((service) => service.slug === row.slug) ?? fallbackServices[index % fallbackServices.length];
      return {
        slug: row.slug,
        name: text(row.nameEs, row.nameEn),
        short: text(row.shortEs, row.shortEn),
        description: text(row.descriptionEs, row.descriptionEn),
        includes: jsonText(row.includes),
        icon: (row.icon as IconName | null) ?? base?.icon ?? "sparkles",
        tone: (row.tone as Tone | null) ?? base?.tone ?? "sand",
        priceFrom: Number(row.priceFromUsd),
        imageUrl: row.imageUrl
      };
    });
  } catch (error) {
    console.error("No se pudieron cargar los servicios.", error);
    return fallbackServices;
  }
});

export async function getStoreService(slug: string) {
  const services = await getStoreServices();
  return services.find((service) => service.slug === slug);
}

const tones: Tone[] = ["champagne", "rose", "sage", "sand", "ink", "blush"];
const icons: IconName[] = ["sparkles", "flower", "gift", "heart", "crown", "frame"];

export const getStorePortfolio = cache(async (): Promise<PortfolioItem[]> => {
  try {
    const rows = await prisma.portfolioItem.findMany({
      where: { visible: true },
      orderBy: [{ featured: "desc" }, { position: "asc" }, { createdAt: "desc" }]
    });
    return rows.map((row, index) => {
      const base = fallbackPortfolio.find((item) => item.title.es === row.titleEs) ?? fallbackPortfolio[index % fallbackPortfolio.length];
      return {
        id: row.id,
        title: text(row.titleEs, row.titleEn),
        type: row.eventType,
        style: row.style ?? "",
        color: row.colors ?? "",
        icon: base?.icon ?? icons[index % icons.length],
        tone: base?.tone ?? tones[index % tones.length],
        imageUrl: row.coverUrl
      };
    });
  } catch (error) {
    console.error("No se pudo cargar el portafolio.", error);
    return fallbackPortfolio;
  }
});

export const getStoreCombos = cache(async (): Promise<Combo[]> => {
  try {
    const now = new Date();
    const rows = await prisma.combo.findMany({
      where: {
        visible: true,
        OR: [{ validFrom: null }, { validFrom: { lte: now } }],
        AND: [{ OR: [{ validTo: null }, { validTo: { gte: now } }] }]
      },
      orderBy: [{ createdAt: "desc" }],
      include: { occasion: true, items: { include: { product: true } } }
    });
    return rows.map((row, index) => {
      const base = fallbackCombos.find((combo) => combo.slug === row.slug) ?? fallbackCombos[index % fallbackCombos.length];
      const special = Number(row.priceUsd ?? 0);
      const essential = Number(row.priceEssentialUsd ?? (special > 0 ? Math.max(1, Math.round(special * 0.8)) : base?.prices.essential ?? 0));
      const premium = Number(row.pricePremiumUsd ?? (special > 0 ? Math.round(special * 1.4) : base?.prices.premium ?? 0));
      const stock = row.items.length > 0 ? Math.min(...row.items.map((item) => item.product.stock)) : 0;
      return {
        id: row.id,
        slug: row.slug,
        name: text(row.nameEs, row.nameEn),
        description: text(row.descriptionEs, row.descriptionEn),
        items: row.items.map((item) => text(`${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.product.nameEs}`, `${item.quantity > 1 ? `${item.quantity}× ` : ""}${item.product.nameEn}`)),
        occasions: row.occasion ? [row.occasion.slug] : [],
        icon: (row.icon as IconName | null) ?? base?.icon ?? "gift",
        tone: (row.tone as Tone | null) ?? base?.tone ?? "sand",
        stock,
        prices: { essential, special: special || base?.prices.special || essential, premium },
        imageUrl: row.imageUrl
      };
    });
  } catch (error) {
    console.error("No se pudieron cargar los combos.", error);
    return fallbackCombos;
  }
});

export type StoreTestimonial = {
  id: string;
  name: string;
  event: LText;
  quote: LText;
  rating: number;
  source: "manual" | "google";
  avatarUrl?: string | null;
  relativeTime?: string | null;
  url?: string | null;
};

export const getStoreTestimonials = cache(async (): Promise<StoreTestimonial[]> => {
  try {
    const rows = await prisma.testimonial.findMany({
      // Solo testimonios reales: los deja un cliente con sesión iniciada tras recibir su pedido.
      where: { status: "approved", customerId: { not: null } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 12
    });
    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      // El código del pedido no se enseña: basta con indicar que es una compra verificada.
      event: text("Compra verificada", "Verified purchase"),
      quote: text(row.quote, row.quote),
      rating: row.rating,
      source: "manual"
    }));
  } catch (error) {
    console.error("No se pudieron cargar los testimonios.", error);
    return [];
  }
});

export type HomeTestimonials = {
  items: StoreTestimonial[];
  google: Pick<GoogleReviewsResult, "configured" | "enabled" | "rating" | "total" | "mapsUrl" | "placeName" | "source" | "error"> | null;
};

export async function getHomeTestimonials(settings: Record<string, unknown>): Promise<HomeTestimonials> {
  const source = String(settings.source ?? "google");
  const limit = Math.max(1, Math.min(12, Number(settings.limit) || 3));
  const manual = await getStoreTestimonials();
  if (source === "manual") return { items: manual.slice(0, limit), google: null };

  const live = await getLiveGoogleReviews();
  const googleItems: StoreTestimonial[] = live.reviews.map((review) => ({
    id: `google-${review.id}`,
    name: review.authorName,
    event: text("Reseña de Google", "Google review"),
    quote: text(review.text, review.text),
    rating: review.rating,
    source: "google",
    avatarUrl: review.authorPhoto,
    relativeTime: review.relativeTime,
    url: review.url
  }));
  const cached = googleItems.length === 0 && live.source !== "live" ? await getCachedGoogleReviews(limit, 1) : [];
  const cachedItems: StoreTestimonial[] = cached.map((review) => ({
    id: `google-${review.id}`,
    name: review.authorName,
    event: text("Reseña de Google", "Google review"),
    quote: text(review.text, review.text),
    rating: review.rating,
    source: "google",
    avatarUrl: review.authorPhoto,
    relativeTime: review.relativeTime,
    url: review.url
  }));

  const items = source === "both" ? [...googleItems, ...manual].slice(0, limit) : (googleItems.length ? googleItems : cachedItems.length ? cachedItems : manual).slice(0, limit);
  return {
    items,
    google: {
      configured: live.configured,
      enabled: live.enabled,
      rating: live.rating,
      total: live.total,
      mapsUrl: live.mapsUrl,
      placeName: live.placeName,
      source: live.source,
      error: live.error
    }
  };
}

export type StorePost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  category: string | null;
  coverImage: string | null;
  publishedAt: Date | null;
  updatedAt: Date;
};

const fallbackPosts = (locale: Locale = "es"): StorePost[] => fallbackGuides.map((guide) => ({
  id: `guide-${guide.slug}`,
  slug: guide.slug,
  title: guide.title[locale],
  excerpt: guide.excerpt[locale],
  body: guide.sections.map((section) => `## ${section.h[locale]}\n\n${section.p[locale]}`).join("\n\n"),
  category: locale === "es" ? "Guías" : "Guides",
  coverImage: null,
  publishedAt: new Date(`${guide.date}T12:00:00.000Z`),
  updatedAt: new Date(`${guide.date}T12:00:00.000Z`)
}));

const localizedGuidePost = (slug: string, locale: Locale): StorePost | null => {
  const guide = fallbackGuides.find((item) => item.slug === slug);
  if (!guide) return null;
  return fallbackPosts(locale).find((post) => post.slug === guide.slug) ?? null;
};

export const getStorePosts = cache(async (limit?: number, locale: Locale = "es"): Promise<StorePost[]> => {
  try {
    const rows = await prisma.post.findMany({
      where: { status: "published", publishedAt: { lte: new Date() } },
      orderBy: { publishedAt: "desc" },
      ...(limit ? { take: limit } : {})
    });
    if (rows.length === 0) return fallbackPosts(locale).slice(0, limit);
    return rows.map((row) => {
      const localized = locale === "en" ? localizedGuidePost(row.slug, locale) : null;
      return {
        id: row.id,
        slug: row.slug,
        title: localized?.title ?? row.title,
        excerpt: localized?.excerpt ?? row.excerpt ?? row.body.slice(0, 180),
        body: localized?.body ?? row.body,
        category: localized?.category ?? row.category,
        coverImage: row.coverImage,
        publishedAt: row.publishedAt,
        updatedAt: row.updatedAt
      };
    });
  } catch (error) {
    console.error("No se pudieron cargar los artículos del blog.", error);
    return fallbackPosts(locale).slice(0, limit);
  }
});

export async function getStorePost(slug: string, locale: Locale = "es") {
  try {
    const row = await prisma.post.findFirst({ where: { slug, status: "published", publishedAt: { lte: new Date() } } });
    if (!row) return fallbackPosts(locale).find((post) => post.slug === slug) ?? null;
    const localized = locale === "en" ? localizedGuidePost(row.slug, locale) : null;
    return {
      id: row.id,
      slug: row.slug,
      title: localized?.title ?? row.title,
      excerpt: localized?.excerpt ?? row.excerpt ?? row.body.slice(0, 180),
      body: localized?.body ?? row.body,
      category: localized?.category ?? row.category,
      coverImage: row.coverImage,
      publishedAt: row.publishedAt,
      updatedAt: row.updatedAt
    } satisfies StorePost;
  } catch {
    return fallbackPosts(locale).find((post) => post.slug === slug) ?? null;
  }
}

export async function getHomeSections() {
  return getSiteSections("home");
}

export async function getFeaturedProducts(limit = 8) {
  const { getStoreProducts } = await import("@/lib/store");
  const products = await getStoreProducts();
  return products.slice(0, limit);
}
