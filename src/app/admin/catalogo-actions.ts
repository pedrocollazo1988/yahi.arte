"use server";

import { revalidatePath } from "@/lib/memo";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { slugify } from "@/lib/utils";

const str = (formData: FormData, key: string) => String(formData.get(key) ?? "").trim();
const optional = (formData: FormData, key: string) => str(formData, key) || null;
const int = (formData: FormData, key: string, fallback = 0) => {
  const value = Number(formData.get(key));
  return Number.isFinite(value) ? Math.trunc(value) : fallback;
};
const checked = (formData: FormData, key: string) => ["on", "true", "1"].includes(str(formData, key));
const safeUrl = (value: string | null) => (value && (/^https?:\/\//i.test(value) || value.startsWith("/")) ? value : null);

function touch(...paths: string[]) {
  for (const path of paths) revalidatePath(path);
}

async function audit(input: Parameters<typeof logAudit>[0]) {
  await logAudit(input);
}

async function uniqueCategorySlug(base: string, ignoreId?: string) {
  const root = slugify(base) || "categoria";
  let slug = root;
  let suffix = 2;
  while (await prisma.category.findFirst({ where: { slug, ...(ignoreId ? { id: { not: ignoreId } } : {}) }, select: { id: true } })) {
    slug = `${root}-${suffix++}`;
  }
  return slug;
}

async function createsCycle(categoryId: string, parentId: string | null) {
  let current = parentId;
  const visited = new Set<string>();
  while (current) {
    if (current === categoryId || visited.has(current)) return true;
    visited.add(current);
    const parent = await prisma.category.findUnique({ where: { id: current }, select: { parentId: true } });
    current = parent?.parentId ?? null;
  }
  return false;
}

export async function saveCategoryAction(formData: FormData) {
  const id = optional(formData, "id");
  const auth = await requirePermission(id ? "catalog.edit" : "catalog.create");
  const nameEs = str(formData, "nameEs");
  const nameEn = str(formData, "nameEn") || nameEs;
  const requestedSlug = str(formData, "slug") || nameEs;
  const parentId = optional(formData, "parentId");
  if (!nameEs || (id && parentId && (await createsCycle(id, parentId)))) redirect("/admin/categorias?error=invalid");

  const slug = await uniqueCategorySlug(requestedSlug, id ?? undefined);
  const data = {
    nameEs,
    nameEn,
    slug,
    parentId,
    descriptionEs: optional(formData, "descriptionEs"),
    descriptionEn: optional(formData, "descriptionEn"),
    imageUrl: safeUrl(optional(formData, "imageUrl")),
    position: int(formData, "position"),
    visible: checked(formData, "visible"),
    seoTitle: optional(formData, "seoTitle"),
    seoDescription: optional(formData, "seoDescription")
  };

  const category = id
    ? await prisma.category.update({ where: { id }, data })
    : await prisma.category.create({ data });
  await audit({
    userId: auth.user.id,
    actorEmail: auth.user.email,
    module: "catalog",
    action: id ? "category_updated" : "category_created",
    entity: "category",
    entityId: category.id,
    after: { nameEs, slug, parentId, visible: data.visible }
  });
  touch("/admin/categorias", "/admin/productos", "/admin/productos/nuevo", "/admin/inventario", "/admin/seo");
  redirect("/admin/categorias?saved=category");
}

export async function deleteCategoryAction(formData: FormData) {
  const auth = await requirePermission("catalog.delete");
  const id = str(formData, "id");
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true, children: true } } }
  });
  if (!category) redirect("/admin/categorias?error=invalid");
  if (category._count.products > 0 || category._count.children > 0) redirect("/admin/categorias?error=in-use");
  await prisma.category.delete({ where: { id } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "category_deleted", entity: "category", entityId: id, before: { nameEs: category.nameEs, slug: category.slug } });
  touch("/admin/categorias", "/admin/productos", "/admin/productos/nuevo", "/admin/inventario", "/admin/seo");
  redirect("/admin/categorias?saved=category");
}

export async function toggleCategoryVisibilityAction(formData: FormData) {
  const auth = await requirePermission("catalog.edit");
  const id = str(formData, "id");
  const category = await prisma.category.findUnique({ where: { id }, select: { visible: true } });
  if (!category) redirect("/admin/categorias?error=invalid");
  await prisma.category.update({ where: { id }, data: { visible: !category.visible } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "category_visibility_changed", entity: "category", entityId: id, after: { visible: !category.visible } });
  touch("/admin/categorias");
  redirect("/admin/categorias?saved=category");
}

export async function addProductImagesAction(formData: FormData) {
  const auth = await requirePermission("catalog.edit");
  const productId = str(formData, "productId");
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, images: { orderBy: { position: "asc" }, select: { url: true, position: true } } } });
  if (!product) redirect("/admin/productos?error=invalid");

  const existing = new Set(product.images.map((image) => image.url));
  const urls = formData.getAll("imageUrl").map((value) => String(value).trim()).map(safeUrl).filter((url): url is string => Boolean(url && !existing.has(url)));
  if (urls.length === 0) redirect(`/admin/productos/${productId}?error=media`);
  if (product.images.length + urls.length > 12) redirect(`/admin/productos/${productId}?error=media-limit`);

  const start = product.images.reduce((max, image) => Math.max(max, image.position), -1) + 1;
  await prisma.productImage.createMany({
    data: urls.map((url, index) => ({ productId, url, alt: null, position: start + index }))
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "product_images_added", entity: "product", entityId: productId, after: { images: urls.length } });
  touch(`/admin/productos/${productId}`, "/admin/productos");
  redirect(`/admin/productos/${productId}?saved=media`);
}

export async function deleteProductImageAction(formData: FormData) {
  const auth = await requirePermission("catalog.edit");
  const productId = str(formData, "productId");
  const imageId = str(formData, "imageId");
  const image = await prisma.productImage.findFirst({ where: { id: imageId, productId } });
  if (!image) redirect(`/admin/productos/${productId}?error=media`);
  await prisma.productImage.delete({ where: { id: imageId } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "product_image_deleted", entity: "product", entityId: productId, before: { url: image.url } });
  touch(`/admin/productos/${productId}`, "/admin/productos");
  redirect(`/admin/productos/${productId}?saved=media`);
}

export async function setPrimaryProductImageAction(formData: FormData) {
  const auth = await requirePermission("catalog.edit");
  const productId = str(formData, "productId");
  const imageId = str(formData, "imageId");
  const images = await prisma.productImage.findMany({ where: { productId }, orderBy: { position: "asc" }, select: { id: true } });
  const target = images.find((image) => image.id === imageId);
  if (!target) redirect(`/admin/productos/${productId}?error=media`);
  await prisma.$transaction(async (tx) => {
    const ordered = [target, ...images.filter((image) => image.id !== imageId)];
    for (const [index, image] of ordered.entries()) {
      await tx.productImage.update({ where: { id: image.id }, data: { position: index } });
    }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "product_primary_image_changed", entity: "product", entityId: productId, after: { imageId } });
  touch(`/admin/productos/${productId}`, "/admin/productos");
  redirect(`/admin/productos/${productId}?saved=media`);
}

export async function moveProductImageAction(formData: FormData) {
  const auth = await requirePermission("catalog.edit");
  const productId = str(formData, "productId");
  const imageId = str(formData, "imageId");
  const direction = str(formData, "direction") === "up" ? -1 : 1;
  const images = await prisma.productImage.findMany({ where: { productId }, orderBy: { position: "asc" }, select: { id: true } });
  const index = images.findIndex((image) => image.id === imageId);
  const nextIndex = index + direction;
  if (index < 0 || nextIndex < 0 || nextIndex >= images.length) redirect(`/admin/productos/${productId}?saved=media`);
  const reordered = [...images];
  [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
  await prisma.$transaction(async (tx) => {
    for (const [position, image] of reordered.entries()) {
      await tx.productImage.update({ where: { id: image.id }, data: { position } });
    }
  });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "product_image_reordered", entity: "product", entityId: productId, after: { imageId, direction } });
  touch(`/admin/productos/${productId}`, "/admin/productos");
  redirect(`/admin/productos/${productId}?saved=media`);
}

export async function saveProductMediaAction(formData: FormData) {
  const auth = await requirePermission("catalog.edit");
  const productId = str(formData, "productId");
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, videoUrl: true, modelUrl: true } });
  if (!product) redirect("/admin/productos?error=invalid");
  const videoUrl = safeUrl(optional(formData, "videoUrl"));
  const modelUrl = safeUrl(optional(formData, "modelUrl"));
  await prisma.product.update({ where: { id: productId }, data: { videoUrl, modelUrl } });
  await audit({ userId: auth.user.id, actorEmail: auth.user.email, module: "catalog", action: "product_media_updated", entity: "product", entityId: productId, before: { videoUrl: product.videoUrl, modelUrl: product.modelUrl }, after: { videoUrl, modelUrl } });
  touch(`/admin/productos/${productId}`, "/admin/productos");
  redirect(`/admin/productos/${productId}?saved=media`);
}
