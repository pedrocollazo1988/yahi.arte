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
import { buttonGhostClass } from "@/components/admin/forms";
import { updateProductAction } from "@/app/admin/actions";
import { deleteProductAction } from "@/app/admin/gestion-actions";

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const auth = await requirePermission("catalog.view");
  const locale = await getAdminLocale();
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: true, variants: true, images: true, tags: { include: { tag: true } }, stockMovements: { orderBy: { createdAt: "desc" }, take: 10 } }
  });
  if (!product || product.deletedAt) notFound();
  const canEdit = hasPermission(auth, "catalog.edit");
  const canDelete = hasPermission(auth, "catalog.delete");
  const name = locale === "es" ? product.nameEs : product.nameEn;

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
              <form action={updateProductAction} className="mt-4 grid gap-3 sm:grid-cols-3">
                <input type="hidden" name="productId" value={product.id} />
                <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
                  {adminT(locale, "products.price")} (USD)
                  <input name="price" type="number" min="0.01" step="0.01" defaultValue={Number(product.priceUsd)} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
                </label>
                <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
                  {adminT(locale, "products.stock")}
                  <input name="stock" type="number" min="0" step="1" defaultValue={product.stock} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5" />
                </label>
                <label className="block text-xs font-semibold text-ink/65 dark:text-white/55">
                  {adminT(locale, "common.status")}
                  <select name="status" defaultValue={product.status} className="mt-1 h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm dark:border-white/10 dark:bg-white/5">
                    {["ACTIVE", "DRAFT", "SOLD_OUT", "ARCHIVED"].map((value) => <option key={value} value={value}>{value}</option>)}
                  </select>
                </label>
                <div className="sm:col-span-3">
                  <button type="submit" className="h-10 rounded-full bg-copper-solid px-5 text-xs font-semibold text-white">{adminT(locale, "common.save")}</button>
                </div>
              </form>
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
