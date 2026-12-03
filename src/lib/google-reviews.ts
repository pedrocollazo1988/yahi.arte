import "server-only";

import { prisma } from "@/lib/prisma";
import {
  defaultGoogleReviewsConfig,
  googleReviewsSettingKey,
  type GoogleReviewsConfig
} from "@/lib/site-content";

export type GooglePlaceReview = {
  id: string;
  authorName: string;
  authorUrl?: string | null;
  authorPhoto?: string | null;
  rating: number;
  text: string;
  relativeTime?: string | null;
  publishedAt?: Date | null;
  language?: string | null;
  url?: string | null;
};

export type GoogleReviewsResult = {
  configured: boolean;
  enabled: boolean;
  reviews: GooglePlaceReview[];
  rating: number | null;
  total: number | null;
  mapsUrl: string | null;
  placeName: string | null;
  source: "live" | "cache" | "disabled";
  error?: string;
};

type StoredConfig = GoogleReviewsConfig & {
  lastSyncedAt?: string;
  placeName?: string;
  rating?: number;
  total?: number;
  mapsUrl?: string;
};

type PlaceResponse = {
  id?: string;
  displayName?: { text?: string };
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: {
    name?: string;
    relativePublishTimeDescription?: string;
    rating?: number;
    text?: { text?: string; languageCode?: string };
    originalText?: { text?: string; languageCode?: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
    publishTime?: string;
  }[];
};

export async function getGoogleReviewsConfig(): Promise<StoredConfig> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: googleReviewsSettingKey } });
    const stored = (row?.value ?? {}) as Partial<StoredConfig>;
    return {
      ...defaultGoogleReviewsConfig,
      ...stored,
      apiKey: stored.apiKey || process.env.GOOGLE_PLACES_API_KEY || "",
      placeId: stored.placeId || process.env.GOOGLE_PLACE_ID || ""
    };
  } catch {
    return defaultGoogleReviewsConfig;
  }
}

async function fetchPlace(placeId: string, apiKey: string, revalidate: number) {
  const url = new URL(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`);
  url.searchParams.set("languageCode", "es");
  url.searchParams.set(
    "fields",
    "id,displayName,rating,userRatingCount,googleMapsUri,reviews"
  );
  url.searchParams.set("key", apiKey);

  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: revalidate > 0 ? { revalidate } : { revalidate: 0 }
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Google Places respondió ${response.status}${detail ? `: ${detail.slice(0, 180)}` : ""}`);
  }
  return (await response.json()) as PlaceResponse;
}

function mapReview(review: NonNullable<PlaceResponse["reviews"]>[number], fallbackId: string): GooglePlaceReview | null {
  const text = review.text?.text?.trim() || review.originalText?.text?.trim() || "";
  const authorName = review.authorAttribution?.displayName?.trim() || "Cliente de Google";
  if (!text) return null;
  return {
    id: review.name || fallbackId,
    authorName,
    authorUrl: review.authorAttribution?.uri ?? null,
    authorPhoto: review.authorAttribution?.photoUri ?? null,
    rating: Math.max(1, Math.min(5, Math.round(review.rating ?? 5))),
    text,
    relativeTime: review.relativePublishTimeDescription ?? null,
    publishedAt: review.publishTime ? new Date(review.publishTime) : null,
    language: review.text?.languageCode ?? review.originalText?.languageCode ?? null,
    url: review.authorAttribution?.uri ?? null
  };
}

export async function getLiveGoogleReviews(): Promise<GoogleReviewsResult> {
  const config = await getGoogleReviewsConfig();
  if (!config.enabled || !config.placeId || !config.apiKey) {
    return {
      configured: Boolean(config.placeId && config.apiKey),
      enabled: config.enabled,
      reviews: [],
      rating: config.rating ?? null,
      total: config.total ?? null,
      mapsUrl: config.mapsUrl ?? null,
      placeName: config.placeName ?? null,
      source: "disabled"
    };
  }

  try {
    const place = await fetchPlace(config.placeId, config.apiKey, 3600);
    const hidden = await prisma.googleReview.findMany({ where: { visible: false }, select: { externalId: true } }).catch(() => []);
    const hiddenIds = new Set(hidden.map((row) => row.externalId));
    const reviews = (place.reviews ?? [])
      .map((review, index) => mapReview(review, `${config.placeId}-${index}`))
      .filter((review): review is GooglePlaceReview => Boolean(review))
      .filter((review) => review.rating >= config.minRating && !hiddenIds.has(review.id))
      .slice(0, config.maxReviews);

    return {
      configured: true,
      enabled: true,
      reviews,
      rating: place.rating ?? null,
      total: place.userRatingCount ?? null,
      mapsUrl: place.googleMapsUri ?? config.mapsUrl ?? null,
      placeName: place.displayName?.text ?? config.placeName ?? null,
      source: "live"
    };
  } catch (error) {
    console.error("No se pudieron cargar las reseñas de Google.", error);
    const cached = await getCachedGoogleReviews(config.maxReviews, config.minRating);
    return {
      configured: true,
      enabled: true,
      reviews: cached,
      rating: config.rating ?? null,
      total: config.total ?? null,
      mapsUrl: config.mapsUrl ?? null,
      placeName: config.placeName ?? null,
      source: "cache",
      error: error instanceof Error ? error.message : "Error desconocido"
    };
  }
}

export async function getCachedGoogleReviews(maxReviews = 6, minRating = 0): Promise<GooglePlaceReview[]> {
  try {
    const rows = await prisma.googleReview.findMany({
      where: { visible: true, rating: { gte: minRating } },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: maxReviews
    });
    return rows.map((row) => ({
      id: row.externalId,
      authorName: row.authorName,
      authorUrl: row.authorUrl,
      authorPhoto: row.authorPhoto,
      rating: row.rating,
      text: row.text,
      relativeTime: row.relativeTime,
      publishedAt: row.publishedAt,
      language: row.language,
      url: row.authorUrl
    }));
  } catch {
    return [];
  }
}

export async function syncGoogleReviews() {
  const config = await getGoogleReviewsConfig();
  if (!config.placeId || !config.apiKey) {
    return { ok: false as const, error: "missing-config" as const };
  }

  const place = await fetchPlace(config.placeId, config.apiKey, 0);
  const fetchedAt = new Date();
  const reviews = (place.reviews ?? [])
    .map((review, index) => mapReview(review, `${config.placeId}-${index}`))
    .filter((review): review is GooglePlaceReview => Boolean(review))
    .filter((review) => review.rating >= config.minRating);

  const ids: string[] = [];
  for (const review of reviews) {
    const externalId = review.id;
    ids.push(externalId);
    await prisma.googleReview.upsert({
      where: { externalId },
      update: {
        authorName: review.authorName,
        authorUrl: review.authorUrl,
        authorPhoto: review.authorPhoto,
        rating: review.rating,
        text: review.text,
        relativeTime: review.relativeTime,
        publishedAt: review.publishedAt,
        language: review.language,
        syncedAt: fetchedAt
      },
      create: {
        externalId,
        authorName: review.authorName,
        authorUrl: review.authorUrl,
        authorPhoto: review.authorPhoto,
        rating: review.rating,
        text: review.text,
        relativeTime: review.relativeTime,
        publishedAt: review.publishedAt,
        language: review.language,
        syncedAt: fetchedAt
      }
    });
  }

  if (ids.length > 0) {
    await prisma.googleReview.deleteMany({ where: { externalId: { notIn: ids } } });
  }

  const nextConfig: StoredConfig = {
    ...config,
    lastSyncedAt: fetchedAt.toISOString(),
    placeName: place.displayName?.text ?? config.placeName ?? "",
    rating: place.rating ?? config.rating ?? 0,
    total: place.userRatingCount ?? config.total ?? 0,
    mapsUrl: place.googleMapsUri ?? config.mapsUrl ?? ""
  };
  await prisma.setting.upsert({
    where: { key: googleReviewsSettingKey },
    update: { value: nextConfig },
    create: { key: googleReviewsSettingKey, value: nextConfig }
  });

  return {
    ok: true as const,
    count: reviews.length,
    rating: place.rating ?? null,
    total: place.userRatingCount ?? null
  };
}
