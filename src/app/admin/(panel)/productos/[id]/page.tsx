import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, Boxes, Tag } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { hasPermission } from "@/lib/permissions";
import { AdminCard, AdminPageHeader, StatusBadge } from "@/components/admin/ui";
import { buttonGhostClass, buttonClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { MediaUpload } from "@/components/admin/media-upload";
import { updateProductAction } from "@/app/admin/actions";
import { deleteProductAction } from "@/app/admin/gestion-actions";
import { addProductImagesAction, deleteProductImageAction, moveProductImageAction, saveProductMediaAction, setPrimaryProductImageAction } from "@/app/admin/catalogo-actions";
import { statusLabel } from "@/lib/status-labels";

export default async function ProductDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  const auth = await requirePermission("catalog.view");
  const locale = await getAdminLocale();
  const { id } = await params;
  const query = await searchParams;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { category: true, variants: true, images: { orderBy: { position: "asc" } }, tags: { include: { tag: true } }, stockMovements: { orderBy: { createdAt: "desc" }, take: 10 } }
    }),
    prisma.category.findMany({ where: { deletedAt: null }, orderBy: [{ position: "asc" }, { nameEs: "asc" }], select: { id: true, nameEs: true, nameEn: true } })
  ]);
  if (!product || product.deletedAt) notFound();
  const canEdit = hasPermission(auth, "catalog.edit");
  const canDelete = hasPermission(auth, "catalog.delete");
  const name = locale === "es" ? product.nameEs : product.nameEn;
  const blobEnabled = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  return (
    <div>
      <Link href="/admin/productos" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-copper dark:text-white/55">
        <ArrowLeft className="h-3.5 w-3.5" /> {adminT(locale, "products.title")}
      </Link>
      <AdminPageHeader
        eyebrow={product.sku}
        title={name}
        text={product.category ? (locale === "es" ? product.category.nameEs : product.category.nameEn) : undefined}
        actions={<><StatusBadge status={product.status} locale={locale} />{product.isDemo && <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">DEMO</span>}</>}
      />

      {query.saved && <div className="mb-4"><Notice tone="success">{locale === "es" ? "Producto actualizado." : "Product updated."}</Notice></div>}
      {query.error && (
        <div className="mb-4">
          <Notice tone="error">
            {locale === "es"
              ? {
                  invalid: "Revisa los campos obligatorios: nombre, SKU, categoría y precio.",
                  slug: "Ya existe otro producto con ese slug. Cambia el nombre o el slug.",
                  sku: "Ya existe otro producto con ese SKU. Usa un código distinto.",
                  duplicate: "Ya existe otro producto con ese slug o SKU.",
                  category: "La categoría seleccionada ya no está disponible.",
                  media: "No se pudo completar la operación de multimedia."
                }[query.error] ?? "No se pudo completar la operación."
              : {
                  invalid: "Check the required fields: name, SKU, category and price.",
                  slug: "Another product already uses that slug. Change the name or slug.",
                  sku: "Another product already uses that SKU. Use a different code.",
                  duplicate: "Another product already uses that slug or SKU.",
                  category: "The selected category is no longer available.",
                  media: "The media operation could not be completed."
                }[query.error] ?? "The operation could not be completed."}
          </Notice>
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <AdminCard>
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-ivory dark:bg-white/5">
            {product.images[0]?.url ? <Image src={product.images[0].url} alt={name} fill unoptimized className="object-cover" /> : <div className="grid h-full place-items-center text-6xl">🎁</div>}
          </div>
          <p className="mt-4 text-sm leading-6 text-muted dark:text-white/50">{locale === "es" ? product.descriptionEs : product.descriptionEn}</p>
          <div className="mt-4 flex items-center justify-between">
            <span className="font-serif text-3xl text-copper">{formatPrice(Number(product.priceUsd))}</span>
            <span className="inline-flex items-center gap-1 text-xs text-muted dark:text-white/55"><Boxes className="h-4 w-4" /> {product.stock} {adminT(locale, "products.stock").toLowerCase()}</span>
          </div>
        </AdminCard>

        <div className="space-y-5">
          {canEdit && (
            <AdminCard>
              <h2 className="font-serif text-xl">{adminT(locale, "common.edit")}</h2>
              <form key={product.updatedAt.toISOString()} action={updateProductAction} className="mt-4 space-y-5">
                <input type="hidden" name="productId" value={product.id} />

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label={locale === "es" ? "Nombre ES" : "Name ES"}><Input name="nameEs" defaultValue={product.nameEs} required /></Field>
                  <Field label={locale === "es" ? "Nombre EN" : "Name EN"}><Input name="nameEn" defaultValue={product.nameEn} /></Field>
                  <Field label="Slug"><Input name="slug" defaultValue={product.slug} /></Field>
                  <Field label="SKU"><Input name="sku" defaultValue={product.sku} required /></Field>
                  <Field label={locale === "es" ? "Resumen ES" : "Short ES"} className="sm:col-span-2"><Input name="shortEs" defaultValue={product.shortEs} /></Field>
                  <Field label={locale === "es" ? "Resumen EN" : "Short EN"} className="sm:col-span-2"><Input name="shortEn" defaultValue={product.shortEn} /></Field>
                  <Field label={locale === "es" ? "Descripción ES" : "Description ES"} className="sm:col-span-2"><Textarea name="descriptionEs" defaultValue={product.descriptionEs} /></Field>
                  <Field label={locale === "es" ? "Descripción EN" : "Description EN"} className="sm:col-span-2"><Textarea name="descriptionEn" defaultValue={product.descriptionEn} /></Field>
                </div>

                <div className="border-t border-ink/5 pt-4 dark:border-white/10">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted dark:text-white/50">{locale === "es" ? "Precio y stock" : "Price & stock"}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Field label={`${adminT(locale, "products.price")} (USD)`}><Input name="price" type="number" min="0.01" step="0.01" defaultValue={Number(product.priceUsd)} required /></Field>
                    <Field label={locale === "es" ? "Precio anterior (USD)" : "Compare at (USD)"}><Input name="compareAt" type="number" min="0" step="0.01" defaultValue={product.compareAtUsd ? Number(product.compareAtUsd) : ""} /></Field>
                    <Field label={locale === "es" ? "Costo (USD)" : "Cost (USD)"}><Input name="cost" type="number" min="0" step="0.01" defaultValue={product.costUsd ? Number(product.costUsd) : ""} /></Field>
                    <Field label={adminT(locale, "products.stock")}><Input name="stock" type="number" min="0" step="1" defaultValue={product.stock} required /></Field>
                    <Field label={locale === "es" ? "Umbral de stock bajo" : "Low stock threshold"}><Input name="lowStockThreshold" type="number" min="0" step="1" defaultValue={product.lowStockThreshold} /></Field>
                    <Field label={locale === "es" ? "Días de preparación" : "Preparation days"}><Input name="prepDays" type="number" min="0" step="1" defaultValue={product.prepDays} /></Field>
                    <Field label={adminT(locale, "common.status")}><Select name="status" defaultValue={product.status}>{["ACTIVE", "DRAFT", "SOLD_OUT", "ARCHIVED"].map((value) => <option key={value} value={value}>{statusLabel(value, locale)}</option>)}</Select></Field>
                    <Field label={adminT(locale, "products.category")}><Select name="categoryId" defaultValue={product.categoryId}>{categories.map((category) => <option key={category.id} value={category.id}>{locale === "es" ? category.nameEs : category.nameEn}</option>)}</Select></Field>
                    <div className="sm:col-span-2"><Checkbox name="allowBackorder" label={locale === "es" ? "Permitir pedidos sin stock" : "Allow backorders"} defaultChecked={product.allowBackorder} /></div>
                  </div>
                </div>

                <div className="border-t border-ink/5 pt-4 dark:border-white/10">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted dark:text-white/50">SEO</p>
                  <div className="grid gap-3">
                    <Field label="SEO title"><Input name="seoTitle" defaultValue={product.seoTitle ?? ""} /></Field>
                    <Field label="SEO description"><Textarea name="seoDescription" defaultValue={product.seoDescription ?? ""} className="min-h-20" /></Field>
                  </div>
                </div>

                <div className="border-t border-ink/5 pt-4 dark:border-white/10">
                  <button type="submit" className={buttonClass}>{adminT(locale, "common.save")}</button>
                </div>
              </form>
            </AdminCard>
          )}

          {canEdit && (
            <AdminCard>
              <h2 className="font-serif text-xl">{locale === "es" ? "Multimedia del producto" : "Product media"}</h2>
              <p className="mt-1 text-xs text-muted dark:text-white/50">{locale === "es" ? "Sube imágenes optimizadas, un vídeo MP4/WebM o un modelo 3D GLB/USDZ." : "Upload optimised images, an MP4/WebM video or a GLB/USDZ 3D model."}</p>

              <form action={addProductImagesAction} className="mt-4 space-y-3">
                <input type="hidden" name="productId" value={product.id} />
                <MediaUpload blobEnabled={blobEnabled} name="imageUrl" kind="image" multiple label={locale === "es" ? "Añadir imágenes (hasta 12)" : "Add images (up to 12)"} hint={locale === "es" ? "Se recortan a 4:5 en las tarjetas sin deformarse." : "Cropped to 4:5 in cards without distortion."} />
                <button type="submit" className={buttonClass}>{locale === "es" ? "Añadir a la galería" : "Add to gallery"}</button>
              </form>

              {product.images.length > 0 && (
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {product.images.map((image, index) => (
                    <div key={image.id} className="rounded-xl border border-ink/10 p-2 dark:border-white/10">
                      <div className="relative aspect-square overflow-hidden rounded-lg bg-ivory dark:bg-white/5">
                        <Image src={image.url} alt={image.alt ?? name} fill unoptimized className="object-cover" />
                        {index === 0 && <span className="absolute left-2 top-2 rounded-full bg-copper-solid px-2 py-0.5 text-[9px] font-bold text-white">PORTADA</span>}
                      </div>
                      <div className="mt-2 flex flex-wrap items-center gap-1">
                        {index !== 0 && <form action={setPrimaryProductImageAction}><input type="hidden" name="productId" value={product.id} /><input type="hidden" name="imageId" value={image.id} /><button type="submit" className="text-[10px] font-semibold text-copper">Portada</button></form>}
                        {index > 0 && <form action={moveProductImageAction}><input type="hidden" name="productId" value={product.id} /><input type="hidden" name="imageId" value={image.id} /><input type="hidden" name="direction" value="up" /><button type="submit" className="text-[10px] font-semibold text-muted">↑</button></form>}
                        {index < product.images.length - 1 && <form action={moveProductImageAction}><input type="hidden" name="productId" value={product.id} /><input type="hidden" name="imageId" value={image.id} /><input type="hidden" name="direction" value="down" /><button type="submit" className="text-[10px] font-semibold text-muted">↓</button></form>}
                        <form action={deleteProductImageAction} className="ml-auto"><input type="hidden" name="productId" value={product.id} /><input type="hidden" name="imageId" value={image.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{locale === "es" ? "Borrar" : "Delete"}</button></form>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form action={saveProductMediaAction} className="mt-5 space-y-3 border-t border-ink/5 pt-4 dark:border-white/10">
                <input type="hidden" name="productId" value={product.id} />
                <MediaUpload blobEnabled={blobEnabled} name="videoUrl" kind="video" defaultValue={product.videoUrl} label={locale === "es" ? "Vídeo del producto" : "Product video"} />
                <MediaUpload blobEnabled={blobEnabled} name="modelUrl" kind="model" defaultValue={product.modelUrl} label={locale === "es" ? "Modelo 3D del producto" : "Product 3D model"} />
                <button type="submit" className={buttonClass}>{locale === "es" ? "Guardar vídeo y 3D" : "Save video and 3D"}</button>
              </form>

              {(product.videoUrl || product.modelUrl) && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {product.videoUrl && <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">Vídeo</p><video src={product.videoUrl} controls className="aspect-video w-full rounded-xl bg-black" /></div>}
                  {product.modelUrl && <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-muted">3D</p><a href={product.modelUrl} target="_blank" rel="noreferrer" className="grid aspect-video place-items-center rounded-xl border border-dashed border-copper/30 bg-ivory text-xs font-semibold text-copper dark:bg-white/5">{locale === "es" ? "Abrir modelo 3D" : "Open 3D model"}</a></div>}
                </div>
              )}
            </AdminCard>
          )}

          {canDelete && (
            <AdminCard>
              <h2 className="font-serif text-xl text-red-600">{locale === "es" ? "Eliminar producto" : "Delete product"}</h2>
              <form action={deleteProductAction} className="mt-3">
                <input type="hidden" name="id" value={product.id} />
                <button type="submit" className={buttonGhostClass}>{locale === "es" ? "Archivar y eliminar" : "Archive and delete"}</button>
              </form>
            </AdminCard>
          )}

          <AdminCard>
            <h2 className="font-serif text-xl">{locale === "es" ? "Detalles" : "Details"}</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">SKU</dt><dd className="mt-1 font-mono">{product.sku}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Slug</dt><dd className="mt-1">{product.slug}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Costo</dt><dd className="mt-1">{product.costUsd ? formatPrice(Number(product.costUsd)) : "—"}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Precio anterior</dt><dd className="mt-1">{product.compareAtUsd ? formatPrice(Number(product.compareAtUsd)) : "—"}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Umbral de stock</dt><dd className="mt-1">{product.lowStockThreshold}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Etiquetas</dt><dd className="mt-1 flex flex-wrap gap-1">{product.tags.map((entry) => <span key={entry.tagId} className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] dark:bg-white/10">{locale === "es" ? entry.tag.nameEs : entry.tag.nameEn}</span>)}</dd></div>
            </dl>
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><Tag className="h-4 w-4 text-copper" /> {locale === "es" ? "Variantes" : "Variants"}</h2>
            {product.variants.length === 0 ? <p className="mt-3 text-sm text-muted dark:text-white/55">—</p> : (
              <div className="mt-3 divide-y divide-ink/5 text-sm dark:divide-white/5">
                {product.variants.map((variant) => (
                  <div key={variant.id} className="flex items-center justify-between py-2">
                    <span>{variant.name}</span>
                    <span className="text-muted dark:text-white/55">{variant.stock} · {formatPrice(Number(variant.priceUsd))}</span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{locale === "es" ? "Movimientos de inventario" : "Inventory movements"}</h2>
            {product.stockMovements.length === 0 ? <p className="mt-3 text-sm text-muted dark:text-white/55">—</p> : (
              <div className="mt-3 divide-y divide-ink/5 text-sm dark:divide-white/5">
                {product.stockMovements.map((move) => (
                  <div key={move.id} className="flex items-center justify-between py-2">
                    <span>{move.reason ?? move.type}</span>
                    <span className={move.quantity >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-red-600"}>{move.quantity > 0 ? "+" : ""}{move.quantity}</span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
