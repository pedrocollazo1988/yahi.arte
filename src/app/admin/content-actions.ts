"use server";

import { revalidatePath } from "@/lib/memo";
import type { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { googleReviewsSettingKey } from "@/lib/site-content";
import { syncGoogleReviews } from "@/lib/google-reviews";

const str = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const optional = (formData: FormData, key: string) => str(formData, key) || null;
const num = (formData: FormData, key: string, fallback = 0) => {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? value : fallback;
};
const int = (formData: FormData, key: string, fallback = 0) => Math.trunc(num(formData, key, fallback));
const checked = (formData: FormData, key: string) => ["on", "true", "1"].includes(str(formData, key));
const slugify = (value: string) =>
  value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const lines = (formData: FormData, key: string) => str(formData, key).split("\n").map((line) => line.trim()).filter(Boolean);
const builderItems = (formData: FormData, key: string) =>
  lines(formData, key)
    .map((line) => {
      const [rawId, nameEs, nameEn, rawPrice, rawVisible] = line.split("|").map((part) => part.trim());
      return {
        id: slugify(rawId || nameEs),
        nameEs: nameEs || "",
        nameEn: nameEn || nameEs || "",
        price: Number(rawPrice) || 0,
        visible: rawVisible ? !["0", "false", "no"].includes(rawVisible.toLowerCase()) : true
      };
    })
    .filter((item) => item.id && item.nameEs);

const touch = (...paths: string[]) => {
  for (const path of paths) revalidatePath(path);
};

async function audit(input: Parameters<typeof logAudit>[0]) {
  await logAudit(input);
}

function buildSectionSettings(formData: FormData, pageKey: string, sectionKey: string, existing: unknown) {
  const base = (existing && typeof existing === "object" ? existing : {}) as Record<string, unknown>;
  const settings: Record<string, unknown> = { ...base };

  if (sectionKey === "hero") {
    settings.badgeEs = str(formData, "badgeEs");
    settings.badgeEn = str(formData, "badgeEn");
    settings.secondaryCtaLabelEs = str(formData, "secondaryCtaLabelEs");
    settings.secondaryCtaLabelEn = str(formData, "secondaryCtaLabelEn");
    settings.secondaryCtaHref = str(formData, "secondaryCtaHref");
    settings.stats = [1, 2, 3]
      .map((index) => ({
        value: str(formData, `statValue${index}`),
        labelEs: str(formData, `statLabelEs${index}`),
        labelEn: str(formData, `statLabelEn${index}`)
      }))
      .filter((stat) => stat.value || stat.labelEs || stat.labelEn);
    if (formData.has("heroSlides")) {
      settings.slides = lines(formData, "heroSlides")
        .map((line) => {
          const [src, altEs, altEn, position] = line.split("|").map((part) => part.trim());
          return { src, altEs, altEn, position };
        })
        .filter((slide) => slide.src);
    }
  }

  if (pageKey === "home" && sectionKey === "about") {
    settings.stat = str(formData, "aboutStat");
    settings.statLabelEs = str(formData, "aboutStatLabelEs");
    settings.statLabelEn = str(formData, "aboutStatLabelEn");
  }

  if (sectionKey === "trust") {
    settings.items = [1, 2, 3, 4]
      .map((index) => ({ textEs: str(formData, `trustEs${index}`), textEn: str(formData, `trustEn${index}`) }))
      .filter((item) => item.textEs || item.textEn);
  }

  if (sectionKey === "cards") {
    settings.cards = [1, 2]
      .map((index) => ({
        titleEs: str(formData, `cardTitleEs${index}`),
        titleEn: str(formData, `cardTitleEn${index}`),
        textEs: str(formData, `cardTextEs${index}`),
        textEn: str(formData, `cardTextEn${index}`),
        href: str(formData, `cardHref${index}`),
        icon: str(formData, `cardIcon${index}`),
        tone: str(formData, `cardTone${index}`),
        imageUrl: str(formData, `cardImageUrl${index}`)
      }))
      .filter((card) => card.titleEs || card.titleEn || card.textEs || card.textEn);
  }

  if (sectionKey === "process" || (pageKey === "services" && sectionKey === "steps")) {
    settings.steps = [1, 2, 3, 4, 5]
      .map((index) => ({ es: str(formData, `stepEs${index}`), en: str(formData, `stepEn${index}`), textEs: str(formData, `stepTextEs${index}`), textEn: str(formData, `stepTextEn${index}`) }))
      .filter((step) => step.es || step.en || step.textEs || step.textEn);
  }

  if (pageKey === "combos" && sectionKey === "hero") {
    settings.tiers = [1, 2, 3]
      .map((index) => ({
        labelEs: str(formData, `tierLabelEs${index}`),
        labelEn: str(formData, `tierLabelEn${index}`),
        textEs: str(formData, `tierTextEs${index}`),
        textEn: str(formData, `tierTextEn${index}`)
      }))
      .filter((tier) => tier.labelEs || tier.labelEn || tier.textEs || tier.textEn);
  }

  if (pageKey === "contact" && sectionKey === "info") {
    settings.whatsapp = str(formData, "contactWhatsapp");
    settings.email = str(formData, "contactEmail");
    settings.address = str(formData, "contactAddress");
    settings.mapUrl = str(formData, "contactMapUrl");
    settings.hoursEs = str(formData, "contactHoursEs");
    settings.hoursEn = str(formData, "contactHoursEn");
  }

  if (pageKey === "about" && sectionKey === "values") {
    settings.items = [1, 2, 3, 4]
      .map((index) => ({
        titleEs: str(formData, `valueTitleEs${index}`),
        titleEn: str(formData, `valueTitleEn${index}`),
        textEs: str(formData, `valueTextEs${index}`),
        textEn: str(formData, `valueTextEn${index}`)
      }))
      .filter((item) => item.titleEs || item.titleEn || item.textEs || item.textEn);
  }

  if (pageKey === "faq" && sectionKey === "list") {
    settings.items = Array.from({ length: 10 }, (_, i) => i + 1)
      .map((index) => ({
        qEs: str(formData, `faqQEs${index}`),
        qEn: str(formData, `faqQEn${index}`),
        aEs: str(formData, `faqAEs${index}`),
        aEn: str(formData, `faqAEn${index}`)
      }))
      .filter((item) => item.qEs || item.qEn || item.aEs || item.aEn);
  }

  if (sectionKey === "testimonials") {
    settings.source = str(formData, "source") || "google";
    settings.limit = Math.max(1, Math.min(12, int(formData, "limit", 3)));
    settings.showGoogleBadge = checked(formData, "showGoogleBadge");
  }

  if (["featured", "combos", "services", "portfolio", "blog"].includes(sectionKey)) {
    settings.limit = Math.max(1, Math.min(24, int(formData, "limit", 3)));
  }

  if (pageKey === "build-gift" && sectionKey === "builder") {
    settings.bases = builderItems(formData, "builderBases");
    settings.extras = builderItems(formData, "builderExtras");
  }

  if (pageKey === "about" && sectionKey === "story") {
    settings.team = [1, 2, 3]
      .map((index) => ({
        titleEs: str(formData, `teamTitleEs${index}`),
        titleEn: str(formData, `teamTitleEn${index}`),
        textEs: str(formData, `teamTextEs${index}`),
        textEn: str(formData, `teamTextEn${index}`)
      }))
      .filter((item) => item.titleEs || item.titleEn || item.textEs || item.textEn);
    settings.stats = [1, 2, 3]
      .map((index) => ({
        value: str(formData, `aboutStatValue${index}`),
        labelEs: str(formData, `aboutStatLabelEs${index}`),
        labelEn: str(formData, `aboutStatLabelEn${index}`)
      }))
      .filter((item) => item.value || item.labelEs || item.labelEn);
  }

  return settings;
}

export async function saveSectionAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const pageKey = str(formData, "pageKey") || "home";
  const sectionKey = slugify(str(formData, "sectionKey") || str(formData, "titleEs") || "seccion");
  if (!sectionKey) redirect("/admin/contenido?tab=secciones&error=invalid");

  const existing = id
    ? await prisma.siteSection.findUnique({ where: { id } })
    : await prisma.siteSection.findUnique({ where: { pageKey_sectionKey: { pageKey, sectionKey } } });

  const data = {
    pageKey,
    sectionKey,
    eyebrowEs: optional(formData, "eyebrowEs"),
    eyebrowEn: optional(formData, "eyebrowEn"),
    titleEs: optional(formData, "titleEs"),
    titleEn: optional(formData, "titleEn"),
    textEs: optional(formData, "textEs"),
    textEn: optional(formData, "textEn"),
    ctaLabelEs: optional(formData, "ctaLabelEs"),
    ctaLabelEn: optional(formData, "ctaLabelEn"),
    ctaHref: optional(formData, "ctaHref"),
    imageUrl: optional(formData, "imageUrl"),
    settings: buildSectionSettings(formData, pageKey, sectionKey, existing?.settings) as Prisma.InputJsonValue,
    position: int(formData, "position", 0),
    visible: checked(formData, "visible")
  };

  const section = existing
    ? await prisma.siteSection.update({ where: { id: existing.id }, data })
    : await prisma.siteSection.create({ data });

  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: existing ? "section_updated" : "section_created", entity: "site_section", entityId: section.id, after: { pageKey, sectionKey, visible: data.visible } });
  touch("/admin/contenido", "/", "/catalogo", "/combos", "/servicios", "/portafolio", "/blog", "/contacto", "/sobre", "/faq", "/ofertas", "/regalo-ideal", "/solicitar-evento", "/arma-tu-regalo");
  redirect(`/admin/contenido?tab=secciones&pageKey=${pageKey}&saved=section`);
}

export async function toggleSectionAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const pageKey = str(formData, "pageKey") || "home";
  const sectionKey = str(formData, "sectionKey");
  if (!sectionKey) redirect("/admin/contenido?tab=secciones&error=invalid");

  const existing = id
    ? await prisma.siteSection.findUnique({ where: { id } })
    : await prisma.siteSection.findUnique({ where: { pageKey_sectionKey: { pageKey, sectionKey } } });

  const section = existing
    ? await prisma.siteSection.update({ where: { id: existing.id }, data: { visible: !existing.visible } })
    : await prisma.siteSection.create({ data: { pageKey, sectionKey, visible: false } });

  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "section_toggled", entity: "site_section", entityId: section.id, after: { pageKey, sectionKey, visible: section.visible } });
  touch("/admin/contenido", "/", "/catalogo", "/combos", "/servicios", "/portafolio", "/blog", "/contacto", "/sobre", "/faq", "/ofertas", "/regalo-ideal", "/solicitar-evento", "/arma-tu-regalo");
  redirect(`/admin/contenido?tab=secciones&pageKey=${pageKey}&saved=section`);
}

export async function deleteSectionAction(formData: FormData) {
  const auth = await requirePermission("content.delete");
  const id = str(formData, "id");
  const pageKey = str(formData, "pageKey") || "home";
  if (id) {
    await prisma.siteSection.delete({ where: { id } }).catch(() => undefined);
    await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "section_deleted", entity: "site_section", entityId: id });
  }
  touch("/admin/contenido", "/", "/catalogo", "/combos", "/servicios", "/portafolio", "/blog", "/contacto", "/sobre", "/faq", "/ofertas", "/regalo-ideal", "/solicitar-evento", "/arma-tu-regalo");
  redirect(`/admin/contenido?tab=secciones&pageKey=${pageKey}&saved=section`);
}

export async function saveServiceAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const nameEs = str(formData, "nameEs");
  const slug = slugify(str(formData, "slug") || nameEs);
  if (!nameEs || !slug) redirect("/admin/contenido?tab=servicios&error=invalid");

  const data = {
    slug,
    nameEs,
    nameEn: str(formData, "nameEn") || nameEs,
    shortEs: str(formData, "shortEs") || nameEs,
    shortEn: str(formData, "shortEn") || str(formData, "shortEs") || nameEs,
    descriptionEs: str(formData, "descriptionEs") || str(formData, "shortEs") || nameEs,
    descriptionEn: str(formData, "descriptionEn") || str(formData, "descriptionEs") || nameEs,
    includes: lines(formData, "includes"),
    priceFromUsd: num(formData, "priceFromUsd", 0),
    imageUrl: optional(formData, "imageUrl"),
    icon: optional(formData, "icon") ?? "sparkles",
    tone: optional(formData, "tone") ?? "sand",
    position: int(formData, "position", 0),
    visible: checked(formData, "visible"),
    seoTitle: optional(formData, "seoTitle"),
    seoDescription: optional(formData, "seoDescription")
  };

  const service = id
    ? await prisma.service.update({ where: { id }, data })
    : await prisma.service.upsert({ where: { slug }, update: data, create: data });

  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: id ? "service_updated" : "service_created", entity: "service", entityId: service.id, after: { slug, visible: data.visible } });
  touch("/admin/contenido", "/servicios", `/servicios/${slug}`);
  redirect("/admin/contenido?tab=servicios&saved=service");
}

export async function toggleContentItemAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const type = str(formData, "type");
  const id = str(formData, "id");
  if (!id) redirect("/admin/contenido?error=invalid");

  if (type === "service") {
    const row = await prisma.service.findUnique({ where: { id } });
    if (row) await prisma.service.update({ where: { id }, data: { visible: !row.visible } });
  }
  if (type === "portfolio") {
    const row = await prisma.portfolioItem.findUnique({ where: { id } });
    if (row) await prisma.portfolioItem.update({ where: { id }, data: { visible: !row.visible } });
  }
  if (type === "testimonial") {
    const row = await prisma.testimonial.findUnique({ where: { id } });
    if (row) {
      const status = row.status === "approved" ? "hidden" : "approved";
      await prisma.testimonial.update({ where: { id }, data: { status } });
      // Valoración de un pedido: las reseñas de sus productos se publican u ocultan a la vez.
      if (row.customerId && row.event) {
        const order = await prisma.order.findFirst({ where: { code: row.event }, select: { id: true } });
        if (order) await prisma.review.updateMany({ where: { orderId: order.id, customerId: row.customerId }, data: { status } });
      }
    }
  }
  if (type === "post") {
    const row = await prisma.post.findUnique({ where: { id } });
    if (row) await prisma.post.update({ where: { id }, data: { status: row.status === "published" ? "draft" : "published", publishedAt: row.status === "published" ? row.publishedAt : new Date() } });
  }
  if (type === "google") {
    const row = await prisma.googleReview.findUnique({ where: { id } });
    if (row) await prisma.googleReview.update({ where: { id }, data: { visible: !row.visible } });
  }

  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "content_toggled", entity: type, entityId: id });
  touch("/admin/contenido", "/", "/catalogo", "/combos", "/servicios", "/portafolio", "/blog", "/contacto", "/sobre", "/faq", "/ofertas", "/regalo-ideal", "/solicitar-evento", "/arma-tu-regalo");
  redirect(`/admin/contenido?tab=${str(formData, "tab") || "secciones"}&saved=toggle`);
}

export async function deleteServiceAction(formData: FormData) {
  const auth = await requirePermission("content.delete");
  const id = str(formData, "id");
  if (id) {
    try {
      await prisma.service.delete({ where: { id } });
    } catch {
      await prisma.service.update({ where: { id }, data: { visible: false } });
    }
    await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "service_deleted", entity: "service", entityId: id });
  }
  touch("/admin/contenido", "/servicios");
  redirect("/admin/contenido?tab=servicios&saved=service");
}

export async function savePortfolioItemAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const titleEs = str(formData, "titleEs");
  if (!titleEs) redirect("/admin/contenido?tab=portafolio&error=invalid");
  const data = {
    titleEs,
    titleEn: str(formData, "titleEn") || titleEs,
    eventType: str(formData, "eventType") || "social",
    style: optional(formData, "style"),
    colors: optional(formData, "colors"),
    eventDate: str(formData, "eventDate") ? new Date(`${str(formData, "eventDate")}T12:00:00.000Z`) : null,
    coverUrl: str(formData, "coverUrl") || "/logo-mark.png",
    instagramUrl: optional(formData, "instagramUrl"),
    clientPermission: checked(formData, "clientPermission"),
    featured: checked(formData, "featured"),
    visible: checked(formData, "visible"),
    position: int(formData, "position", 0)
  };
  const item = id
    ? await prisma.portfolioItem.update({ where: { id }, data })
    : await prisma.portfolioItem.create({ data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: id ? "portfolio_updated" : "portfolio_created", entity: "portfolio", entityId: item.id, after: { titleEs, visible: data.visible } });
  touch("/admin/contenido", "/portafolio", "/");
  redirect("/admin/contenido?tab=portafolio&saved=portfolio");
}

export async function deletePortfolioItemAction(formData: FormData) {
  const auth = await requirePermission("content.delete");
  const id = str(formData, "id");
  if (id) {
    await prisma.portfolioItem.delete({ where: { id } }).catch(() => undefined);
    await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "portfolio_deleted", entity: "portfolio", entityId: id });
  }
  touch("/admin/contenido", "/portafolio", "/");
  redirect("/admin/contenido?tab=portafolio&saved=portfolio");
}

export async function saveTestimonialAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const name = str(formData, "name");
  const quote = str(formData, "quote");
  if (!name || !quote) redirect("/admin/contenido?tab=testimonios&error=invalid");
  const data = {
    name,
    event: optional(formData, "event"),
    quote,
    rating: Math.max(1, Math.min(5, int(formData, "rating", 5))),
    status: str(formData, "status") || "pending",
    featured: checked(formData, "featured")
  };
  const existing = id ? await prisma.testimonial.findUnique({ where: { id }, select: { customerId: true, event: true } }) : null;
  // Lo que escribió un cliente no se retoca: del suyo solo se cambia si se publica o se destaca.
  const testimonial = id
    ? await prisma.testimonial.update({ where: { id }, data: existing?.customerId ? { status: data.status, featured: data.featured } : data })
    : await prisma.testimonial.create({ data });
  if (existing?.customerId && existing.event) {
    const order = await prisma.order.findFirst({ where: { code: existing.event }, select: { id: true } });
    if (order) await prisma.review.updateMany({ where: { orderId: order.id, customerId: existing.customerId }, data: { status: data.status === "approved" ? "approved" : "hidden" } });
  }
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: id ? "testimonial_updated" : "testimonial_created", entity: "testimonial", entityId: testimonial.id, after: { name, status: data.status } });
  touch("/admin/contenido", "/");
  redirect("/admin/contenido?tab=testimonios&saved=testimonial");
}

export async function deleteTestimonialAction(formData: FormData) {
  const auth = await requirePermission("content.delete");
  const id = str(formData, "id");
  if (id) {
    await prisma.testimonial.delete({ where: { id } }).catch(() => undefined);
    await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "testimonial_deleted", entity: "testimonial", entityId: id });
  }
  touch("/admin/contenido", "/");
  redirect("/admin/contenido?tab=testimonios&saved=testimonial");
}

export async function saveBlogPostAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = optional(formData, "id");
  const title = str(formData, "title");
  const body = str(formData, "body");
  const slug = slugify(str(formData, "slug") || title);
  if (!title || !body || !slug) redirect("/admin/contenido?tab=blog&error=invalid");

  const status = str(formData, "status") || "draft";
  const publishAt = str(formData, "publishedAt");
  const scheduled = status === "scheduled" && publishAt;
  const published = status === "published";
  const publishedAt = scheduled
    ? new Date(publishAt)
    : published
      ? publishAt
        ? new Date(publishAt)
        : new Date()
      : null;

  const data = {
    slug,
    title,
    excerpt: optional(formData, "excerpt"),
    body,
    category: optional(formData, "category"),
    coverImage: optional(formData, "coverImage"),
    seoTitle: optional(formData, "seoTitle"),
    seoDescription: optional(formData, "seoDescription"),
    status: scheduled || published ? "published" : "draft",
    publishedAt
  };
  const post = id
    ? await prisma.post.update({ where: { id }, data })
    : await prisma.post.upsert({ where: { slug }, update: data, create: data });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: id ? "post_updated" : "post_created", entity: "post", entityId: post.id, after: { slug, status: data.status, publishedAt } });
  touch("/admin/contenido", "/admin/agenda", "/blog", `/blog/${slug}`, "/");
  redirect("/admin/contenido?tab=blog&saved=post");
}

export async function deleteBlogPostAction(formData: FormData) {
  const auth = await requirePermission("content.delete");
  const id = str(formData, "id");
  if (id) {
    await prisma.post.delete({ where: { id } }).catch(() => undefined);
    await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "post_deleted", entity: "post", entityId: id });
  }
  touch("/admin/contenido", "/admin/agenda", "/blog");
  redirect("/admin/contenido?tab=blog&saved=post");
}

export async function saveGoogleReviewsConfigAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const current = await prisma.setting.findUnique({ where: { key: googleReviewsSettingKey } });
  const previous = (current?.value && typeof current.value === "object" ? current.value : {}) as Record<string, unknown>;
  const apiKey = str(formData, "apiKey");
  const value = {
    ...previous,
    enabled: checked(formData, "enabled"),
    placeId: str(formData, "placeId"),
    apiKey: apiKey || String(previous.apiKey ?? ""),
    maxReviews: Math.max(1, Math.min(20, int(formData, "maxReviews", 6))),
    minRating: Math.max(1, Math.min(5, int(formData, "minRating", 4)))
  };
  await prisma.setting.upsert({ where: { key: googleReviewsSettingKey }, update: { value }, create: { key: googleReviewsSettingKey, value } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "google_reviews_configured", entity: "setting", entityId: googleReviewsSettingKey, after: { enabled: value.enabled, placeId: value.placeId, maxReviews: value.maxReviews } });
  touch("/admin/contenido", "/");
  redirect("/admin/contenido?tab=resenas&saved=google-config");
}

export async function syncGoogleReviewsAction() {
  const auth = await requirePermission("content.edit");
  let result: Awaited<ReturnType<typeof syncGoogleReviews>>;
  try {
    result = await syncGoogleReviews();
  } catch (error) {
    console.error("No se pudieron sincronizar las reseñas de Google.", error);
    redirect("/admin/contenido?tab=resenas&error=google-sync");
  }
  if (!result.ok) {
    redirect("/admin/contenido?tab=resenas&error=google-config");
  }
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "google_reviews_synced", entity: "google_review", after: { count: result.count, rating: result.rating } });
  touch("/admin/contenido", "/");
  redirect("/admin/contenido?tab=resenas&saved=google-sync");
}

export async function toggleGoogleReviewAction(formData: FormData) {
  const auth = await requirePermission("content.edit");
  const id = str(formData, "id");
  const review = await prisma.googleReview.findUnique({ where: { id } });
  if (!review) redirect("/admin/contenido?tab=resenas&error=invalid");
  await prisma.googleReview.update({ where: { id }, data: { visible: !review.visible } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "google_review_toggled", entity: "google_review", entityId: id, after: { visible: !review.visible } });
  touch("/admin/contenido", "/");
  redirect("/admin/contenido?tab=resenas&saved=google-review");
}

export async function deleteGoogleReviewAction(formData: FormData) {
  const auth = await requirePermission("content.delete");
  const id = str(formData, "id");
  if (id) {
    await prisma.googleReview.delete({ where: { id } }).catch(() => undefined);
    await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "content", action: "google_review_deleted", entity: "google_review", entityId: id });
  }
  touch("/admin/contenido", "/");
  redirect("/admin/contenido?tab=resenas&saved=google-review");
}
