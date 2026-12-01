import Link from "next/link";
import { FolderTree, Plus, Tags } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { AdminCard, AdminPageHeader, EmptyState, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { MediaUpload } from "@/components/admin/media-upload";
import { deleteCategoryAction, saveCategoryAction, toggleCategoryVisibilityAction } from "@/app/admin/catalogo-actions";

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const auth = await requirePermission("catalog.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const categories = await prisma.category.findMany({
    where: { deletedAt: null },
    include: {
      parent: { select: { nameEs: true, nameEn: true } },
      _count: { select: { products: true, children: true } },
      products: { where: { deletedAt: null }, select: { stock: true } }
    },
    orderBy: [{ position: "asc" }, { nameEs: "asc" }]
  });
  const canEdit = auth.roleKey === "OWNER" || auth.permissionKeys.has("catalog.edit");
  const canCreate = auth.roleKey === "OWNER" || auth.permissionKeys.has("catalog.create");
  const canDelete = auth.roleKey === "OWNER" || auth.permissionKeys.has("catalog.delete");
  const blobEnabled = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Catálogo" : "Catalog"}
        title={es ? "Categorías" : "Categories"}
        text={es ? "Organiza el catálogo, controla qué categorías se muestran y revisa sus productos e inventario." : "Organise the catalog, control which categories are visible and review products and stock."}
        actions={<Link href="/admin/productos" className={buttonGhostClass}><Tags className="h-3.5 w-3.5" /> {es ? "Productos" : "Products"}</Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Categoría guardada." : "Category saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{params.error === "in-use" ? (es ? "No se puede borrar: tiene productos o subcategorías asociadas." : "Cannot delete: it has products or subcategories.") : (es ? "No se pudo completar la operación." : "The operation could not be completed.")}</Notice></div>}

      {canCreate && (
        <AdminCard className="mb-5">
          <h2 className="flex items-center gap-2 font-serif text-xl"><Plus className="h-4 w-4 text-copper" /> {es ? "Nueva categoría" : "New category"}</h2>
          <form action={saveCategoryAction} className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <Field label={es ? "Nombre ES" : "Name ES"}><Input name="nameEs" required /></Field>
            <Field label={es ? "Nombre EN" : "Name EN"}><Input name="nameEn" /></Field>
            <Field label={es ? "Slug" : "Slug"}><Input name="slug" placeholder="ramos-de-flores" /></Field>
            <Field label={es ? "Categoría padre" : "Parent category"}>
              <Select name="parentId" defaultValue=""><option value="">{es ? "Sin padre" : "No parent"}</option>{categories.map((category) => <option key={category.id} value={category.id}>{es ? category.nameEs : category.nameEn}</option>)}</Select>
            </Field>
            <Field label={es ? "Posición" : "Position"}><Input name="position" type="number" step="1" defaultValue="0" /></Field>
            <div className="flex items-end pb-2"><Checkbox name="visible" label={es ? "Visible en la tienda" : "Visible in store"} defaultChecked /></div>
            <Field label={es ? "Descripción ES" : "Description ES"} className="sm:col-span-2 xl:col-span-3"><Textarea name="descriptionEs" className="min-h-16" /></Field>
            <Field label={es ? "Descripción EN" : "Description EN"} className="sm:col-span-2 xl:col-span-3"><Textarea name="descriptionEn" className="min-h-16" /></Field>
            <div className="sm:col-span-2 xl:col-span-3"><MediaUpload blobEnabled={blobEnabled} name="imageUrl" kind="image" label={es ? "Imagen de categoría" : "Category image"} /></div>
            <Field label="SEO title"><Input name="seoTitle" /></Field>
            <Field label="SEO description" className="sm:col-span-2"><Input name="seoDescription" /></Field>
            <div className="sm:col-span-2 xl:col-span-3"><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Crear categoría" : "Create category"}</button></div>
          </form>
        </AdminCard>
      )}

      {categories.length === 0 ? (
        <EmptyState title={es ? "Todavía no hay categorías." : "No categories yet."} />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {categories.map((category) => {
            const units = category.products.reduce((sum, product) => sum + product.stock, 0);
            const name = es ? category.nameEs : category.nameEn;
            return (
              <AdminCard key={category.id}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-ivory text-copper dark:bg-white/10">
                      {category.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={category.imageUrl} alt="" className="h-full w-full object-cover" />
                      ) : <FolderTree className="h-6 w-6" />}
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-serif text-xl text-ink dark:text-white">{name}</h2>
                      <p className="text-[11px] text-muted dark:text-white/50">/{category.slug}{category.parent ? ` · ${es ? category.parent.nameEs : category.parent.nameEn}` : ""}</p>
                    </div>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={category.visible ? "ACTIVE" : "DRAFT"} locale={locale} />
                    <span className="text-[10px] text-muted">{es ? "Pos." : "Pos."} {category.position}</span>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-ivory px-2 py-2 dark:bg-white/5"><p className="text-lg font-semibold">{category._count.products}</p><p className="text-[10px] text-muted">{es ? "Productos" : "Products"}</p></div>
                  <div className="rounded-xl bg-ivory px-2 py-2 dark:bg-white/5"><p className="text-lg font-semibold">{units}</p><p className="text-[10px] text-muted">{es ? "Unidades" : "Units"}</p></div>
                  <div className="rounded-xl bg-ivory px-2 py-2 dark:bg-white/5"><p className="text-lg font-semibold">{category._count.children}</p><p className="text-[10px] text-muted">{es ? "Subcategorías" : "Children"}</p></div>
                </div>

                {canEdit && (
                  <details className="mt-3 border-t border-ink/5 pt-3 dark:border-white/10">
                    <summary className="cursor-pointer text-xs font-semibold text-copper">{es ? "Editar categoría" : "Edit category"}</summary>
                    <form action={saveCategoryAction} className="mt-3 grid gap-3 sm:grid-cols-2">
                      <input type="hidden" name="id" value={category.id} />
                      <Field label={es ? "Nombre ES" : "Name ES"}><Input name="nameEs" defaultValue={category.nameEs} required /></Field>
                      <Field label={es ? "Nombre EN" : "Name EN"}><Input name="nameEn" defaultValue={category.nameEn} /></Field>
                      <Field label={es ? "Slug" : "Slug"}><Input name="slug" defaultValue={category.slug} /></Field>
                      <Field label={es ? "Padre" : "Parent"}>
                        <Select name="parentId" defaultValue={category.parentId ?? ""}><option value="">{es ? "Sin padre" : "No parent"}</option>{categories.filter((item) => item.id !== category.id).map((item) => <option key={item.id} value={item.id}>{es ? item.nameEs : item.nameEn}</option>)}</Select>
                      </Field>
                      <Field label={es ? "Posición" : "Position"}><Input name="position" type="number" step="1" defaultValue={category.position} /></Field>
                      <div className="flex items-end pb-2"><Checkbox name="visible" label={es ? "Visible" : "Visible"} defaultChecked={category.visible} /></div>
                      <Field label={es ? "Descripción ES" : "Description ES"} className="sm:col-span-2"><Textarea name="descriptionEs" className="min-h-16" defaultValue={category.descriptionEs ?? ""} /></Field>
                      <Field label={es ? "Descripción EN" : "Description EN"} className="sm:col-span-2"><Textarea name="descriptionEn" className="min-h-16" defaultValue={category.descriptionEn ?? ""} /></Field>
                      <div className="sm:col-span-2"><MediaUpload blobEnabled={blobEnabled} name="imageUrl" kind="image" defaultValue={category.imageUrl} label={es ? "Imagen" : "Image"} /></div>
                      <Field label="SEO title"><Input name="seoTitle" defaultValue={category.seoTitle ?? ""} /></Field>
                      <Field label="SEO description"><Input name="seoDescription" defaultValue={category.seoDescription ?? ""} /></Field>
                      <div className="sm:col-span-2"><button type="submit" className={buttonClass}>{es ? "Guardar cambios" : "Save changes"}</button></div>
                    </form>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <form action={toggleCategoryVisibilityAction}><input type="hidden" name="id" value={category.id} /><button type="submit" className={buttonGhostClass}>{category.visible ? (es ? "Ocultar" : "Hide") : (es ? "Mostrar" : "Show")}</button></form>
                      {canDelete && <form action={deleteCategoryAction}><input type="hidden" name="id" value={category.id} /><button type="submit" disabled={category._count.products > 0 || category._count.children > 0} className={`${buttonGhostClass} text-red-600 disabled:cursor-not-allowed disabled:opacity-40`}>{es ? "Borrar" : "Delete"}</button></form>}
                    </div>
                  </details>
                )}
              </AdminCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
