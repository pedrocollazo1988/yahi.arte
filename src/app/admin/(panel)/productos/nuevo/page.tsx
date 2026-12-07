import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { createProductAction } from "@/app/admin/fase2-actions";
import { MediaUpload } from "@/components/admin/media-upload";

export default async function NewProductPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requirePermission("catalog.edit");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const categories = await prisma.category.findMany({ where: { deletedAt: null }, orderBy: { nameEs: "asc" } });
  const blobEnabled = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  return (
    <div>
      <Link href="/admin/productos" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-copper dark:text-white/55"><ArrowLeft className="h-3.5 w-3.5" /> {adminT(locale, "products.title")}</Link>
      <AdminPageHeader eyebrow={adminT(locale, "group.catalog")} title={es ? "Nuevo producto" : "New product"} text={es ? "Crea la ficha, el precio y el stock inicial. Después podrás añadir variantes, imágenes y preguntas." : "Create the product, price and initial stock. Add variants, images and FAQs afterwards."} />
      {params.error && (
        <div className="mb-4">
          <Notice tone="error">
            {es
              ? {
                  invalid: "No se pudo crear. Revisa nombre, SKU, categoría y precio.",
                  slug: "Ya existe un producto con ese slug. Déjalo vacío para generarlo automáticamente o usa otro.",
                  sku: "Ya existe un producto con ese SKU. Usa un código distinto."
                }[params.error] ?? "No se pudo crear el producto."
              : {
                  invalid: "Could not create. Check name, SKU, category and price.",
                  slug: "A product already uses that slug. Leave it empty to generate one automatically or use another.",
                  sku: "A product already uses that SKU. Use a different code."
                }[params.error] ?? "The product could not be created."}
          </Notice>
        </div>
      )}

      <form action={createProductAction} className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Datos básicos" : "Basic details"}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={es ? "Nombre ES" : "Name ES"}><Input name="nameEs" required /></Field>
              <Field label={es ? "Nombre EN" : "Name EN"}><Input name="nameEn" /></Field>
              <Field label={es ? "Slug" : "Slug"}><Input name="slug" placeholder="ramo-de-rosas" /></Field>
              <Field label="SKU"><Input name="sku" required placeholder="YH-001" /></Field>
              <Field label={es ? "Categoría" : "Category"}><Select name="categoryId" required defaultValue=""><option value="">{es ? "Seleccionar" : "Select"}</option>{categories.map((category) => <option key={category.id} value={category.id}>{es ? category.nameEs : category.nameEn}</option>)}</Select></Field>
              <Field label={es ? "Estado" : "Status"}><Select name="status" defaultValue="DRAFT"><option value="DRAFT">{es ? "Borrador" : "Draft"}</option><option value="ACTIVE">{es ? "Activo" : "Active"}</option><option value="SOLD_OUT">{es ? "Agotado" : "Sold out"}</option></Select></Field>
              <Field label={es ? "Resumen ES" : "Short ES"} className="sm:col-span-2"><Input name="shortEs" /></Field>
              <Field label={es ? "Resumen EN" : "Short EN"} className="sm:col-span-2"><Input name="shortEn" /></Field>
              <Field label={es ? "Descripción ES" : "Description ES"} className="sm:col-span-2"><Textarea name="descriptionEs" className="min-h-24" /></Field>
              <Field label={es ? "Descripción EN" : "Description EN"} className="sm:col-span-2"><Textarea name="descriptionEn" className="min-h-24" /></Field>
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Precio y stock" : "Price & stock"}</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <Field label={es ? "Precio (USD)" : "Price (USD)"}><Input name="price" type="number" min="0.01" step="0.01" required /></Field>
              <Field label={es ? "Precio anterior (USD)" : "Compare at (USD)"}><Input name="compareAt" type="number" min="0" step="0.01" /></Field>
              <Field label={es ? "Costo (USD)" : "Cost (USD)"}><Input name="cost" type="number" min="0" step="0.01" /></Field>
              <Field label={es ? "Stock inicial" : "Initial stock"}><Input name="stock" type="number" min="0" step="1" defaultValue="0" /></Field>
              <Field label={es ? "Umbral de stock bajo" : "Low stock threshold"}><Input name="lowStockThreshold" type="number" min="0" step="1" defaultValue="8" /></Field>
              <Field label={es ? "Días de preparación" : "Preparation days"}><Input name="prepDays" type="number" min="0" step="1" defaultValue="1" /></Field>
            </div>
          </AdminCard>
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Multimedia" : "Media"}</h2>
            <p className="mt-1 text-xs text-muted dark:text-white/50">{es ? "Formatos recomendados: WebP/AVIF para imágenes, MP4 H.264 o WebM para vídeo y GLB o USDZ para 3D." : "Recommended formats: WebP/AVIF images, MP4 H.264 or WebM video, and GLB or USDZ for 3D."}</p>
            <div className="mt-4 space-y-4">
              <MediaUpload blobEnabled={blobEnabled} name="imageUrl" kind="image" multiple label={es ? "Imágenes (la primera será la portada)" : "Images (the first one is the cover)"} hint={es ? "Se recortan a 4:5 en las tarjetas sin deformarse." : "Cropped to 4:5 in cards without distortion."} />
              <MediaUpload blobEnabled={blobEnabled} name="videoUrl" kind="video" label={es ? "Vídeo" : "Video"} />
              <MediaUpload blobEnabled={blobEnabled} name="modelUrl" kind="model" label={es ? "Modelo 3D" : "3D model"} />
            </div>
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">SEO</h2>
            <div className="mt-4 space-y-3">
              <Field label="SEO title"><Input name="seoTitle" /></Field>
              <Field label="SEO description"><Textarea name="seoDescription" className="min-h-20" /></Field>
              <Checkbox name="allowBackorder" label={es ? "Permitir pedidos sin stock" : "Allow backorders"} />
            </div>
            <button type="submit" className={`${buttonClass} mt-4 w-full`}><Plus className="h-4 w-4" /> {es ? "Crear producto" : "Create product"}</button>
            <Link href="/admin/productos" className={`${buttonGhostClass} mt-2 w-full`}>{es ? "Cancelar" : "Cancel"}</Link>
          </AdminCard>
          <AdminCard>
            <p className="text-xs leading-5 text-muted dark:text-white/55">{es ? "El stock inicial se registra como movimiento de inventario. Podrás ajustar existencias y añadir variantes desde la ficha." : "Initial stock is recorded as an inventory movement. Adjust stock and add variants from the product page."}</p>
          </AdminCard>
        </aside>
      </form>
    </div>
  );
}
