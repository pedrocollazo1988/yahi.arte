import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Eye, EyeOff, FolderTree, Pencil, Plus, Tags, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { ListSearch, Pagination } from "@/components/admin/list-tools";
import { MediaUpload } from "@/components/admin/media-upload";
import { deleteCategoryAction, saveCategoryAction, toggleCategoryVisibilityAction } from "@/app/admin/catalogo-actions";

const PAGE_SIZE = 10;

type CategoryRow = {
  id: string;
  nameEs: string;
  nameEn: string;
  slug: string;
  parentId: string | null;
  parent: { nameEs: string; nameEn: string } | null;
  position: number;
  visible: boolean;
  descriptionEs: string | null;
  descriptionEn: string | null;
  imageUrl: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  _count: { products: number; children: number };
  products: { stock: number }[];
};

function CategoryFields({
  category,
  categories,
  es,
  blobEnabled
}: {
  category?: CategoryRow | null;
  categories: { id: string; nameEs: string; nameEn: string }[];
  es: boolean;
  blobEnabled: boolean;
}) {
  return (
    <>
      <input type="hidden" name="id" value={category?.id ?? ""} />
      <Field label={es ? "Nombre ES" : "Name ES"}><Input name="nameEs" defaultValue={category?.nameEs ?? ""} required /></Field>
      <Field label={es ? "Nombre EN" : "Name EN"}><Input name="nameEn" defaultValue={category?.nameEn ?? ""} /></Field>
      <Field label="Slug"><Input name="slug" defaultValue={category?.slug ?? ""} placeholder="ramos-de-flores" /></Field>
      <Field label={es ? "Categoría padre" : "Parent category"}>
        <Select name="parentId" defaultValue={category?.parentId ?? ""}>
          <option value="">{es ? "Sin padre" : "No parent"}</option>
          {categories.filter((item) => item.id !== category?.id).map((item) => <option key={item.id} value={item.id}>{es ? item.nameEs : item.nameEn}</option>)}
        </Select>
      </Field>
      <Field label={es ? "Posición" : "Position"}><Input name="position" type="number" step="1" defaultValue={category?.position ?? 0} /></Field>
      <div className="flex items-end pb-2"><Checkbox name="visible" label={es ? "Visible en la tienda" : "Visible in store"} defaultChecked={category?.visible ?? true} /></div>
      <Field label={es ? "Descripción ES" : "Description ES"} className="sm:col-span-2 xl:col-span-3"><Textarea name="descriptionEs" className="min-h-16" defaultValue={category?.descriptionEs ?? ""} /></Field>
      <Field label={es ? "Descripción EN" : "Description EN"} className="sm:col-span-2 xl:col-span-3"><Textarea name="descriptionEn" className="min-h-16" defaultValue={category?.descriptionEn ?? ""} /></Field>
      <div className="sm:col-span-2 xl:col-span-3"><MediaUpload blobEnabled={blobEnabled} name="imageUrl" kind="image" defaultValue={category?.imageUrl ?? undefined} label={es ? "Imagen de categoría" : "Category image"} hint={es ? "Se recorta a 1:1 en las tarjetas sin deformarse." : "Cropped to 1:1 in cards without distortion."} /></div>
      <Field label="SEO title"><Input name="seoTitle" defaultValue={category?.seoTitle ?? ""} /></Field>
      <Field label="SEO description" className="sm:col-span-2"><Input name="seoDescription" defaultValue={category?.seoDescription ?? ""} /></Field>
    </>
  );
}

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; q?: string; page?: string; edit?: string }> }) {
  const auth = await requirePermission("catalog.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  const editingId = params.edit?.trim();
  const where: Prisma.CategoryWhereInput = {
    deletedAt: null,
    ...(q ? { OR: [{ nameEs: { contains: q, mode: "insensitive" } }, { nameEn: { contains: q, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }] } : {})
  };
  const [rows, total, editing, allCategories] = await Promise.all([
    prisma.category.findMany({
      where,
      include: { parent: { select: { nameEs: true, nameEn: true } }, _count: { select: { products: true, children: true } }, products: { where: { deletedAt: null }, select: { stock: true } } },
      orderBy: [{ position: "asc" }, { nameEs: "asc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE
    }),
    prisma.category.count({ where }),
    editingId ? prisma.category.findUnique({ where: { id: editingId }, include: { parent: { select: { nameEs: true, nameEn: true } }, _count: { select: { products: true, children: true } }, products: { where: { deletedAt: null }, select: { stock: true } } } }) : Promise.resolve(null),
    prisma.category.findMany({ where: { deletedAt: null }, select: { id: true, nameEs: true, nameEn: true }, orderBy: [{ position: "asc" }, { nameEs: "asc" }] })
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const canEdit = auth.roleKey === "OWNER" || auth.permissionKeys.has("catalog.edit");
  const canCreate = auth.roleKey === "OWNER" || auth.permissionKeys.has("catalog.create");
  const canDelete = auth.roleKey === "OWNER" || auth.permissionKeys.has("catalog.delete");
  const blobEnabled = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Catálogo" : "Catalog"}
        title={es ? "Categorías" : "Categories"}
        text={es ? "Busca, crea, edita, oculta o elimina categorías y revisa su inventario." : "Search, create, edit, hide or delete categories and review their stock."}
        actions={<Link href="/admin/productos" className={buttonGhostClass}><Tags className="h-3.5 w-3.5" /> {es ? "Productos" : "Products"}</Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Categoría guardada." : "Category saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{params.error === "in-use" ? (es ? "No se puede borrar: tiene productos o subcategorías asociadas." : "Cannot delete: it has products or subcategories.") : (es ? "No se pudo completar la operación." : "The operation could not be completed.")}</Notice></div>}

      {canCreate && !editing && (
        <AdminCard className="mb-5">
          <h2 className="flex items-center gap-2 font-serif text-xl"><Plus className="h-4 w-4 text-copper" /> {es ? "Nueva categoría" : "New category"}</h2>
          <form action={saveCategoryAction} className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <CategoryFields categories={allCategories} es={es} blobEnabled={blobEnabled} />
            <div className="sm:col-span-2 xl:col-span-3"><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Crear categoría" : "Create category"}</button></div>
          </form>
        </AdminCard>
      )}

      {editing && (
        <AdminCard className="mb-5">
          <h2 className="flex items-center gap-2 font-serif text-xl"><Pencil className="h-4 w-4 text-copper" /> {es ? "Editar categoría" : "Edit category"}</h2>
          <form action={saveCategoryAction} className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <CategoryFields category={editing} categories={allCategories} es={es} blobEnabled={blobEnabled} />
            <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-3">
              <button type="submit" className={buttonClass}>{es ? "Guardar cambios" : "Save changes"}</button>
              <Link href="/admin/categorias" className={buttonGhostClass}>{es ? "Cancelar" : "Cancel"}</Link>
            </div>
          </form>
        </AdminCard>
      )}

      <ListSearch action="/admin/categorias" q={q} placeholder={es ? "Buscar categoría…" : "Search category…"} />

      {rows.length === 0 ? <EmptyState title={es ? "Sin categorías" : "No categories"} text={q ? (es ? "Prueba con otra búsqueda." : "Try another search.") : undefined} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr>
                <th className="px-4 py-3">{es ? "Categoría" : "Category"}</th>
                <th className="px-4 py-3">{es ? "Padre" : "Parent"}</th>
                <th className="px-4 py-3">{es ? "Productos" : "Products"}</th>
                <th className="px-4 py-3">{es ? "Unidades" : "Units"}</th>
                <th className="px-4 py-3">{es ? "Orden" : "Order"}</th>
                <th className="px-4 py-3">{es ? "Estado" : "Status"}</th>
                <th className="px-4 py-3 text-right">{es ? "Acciones" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {rows.map((category) => {
                const units = category.products.reduce((sum, product) => sum + product.stock, 0);
                return (
                  <tr key={category.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-ivory text-copper dark:bg-white/10">
                          {category.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={category.imageUrl} alt="" className="h-full w-full object-cover" />
                          ) : <FolderTree className="h-4 w-4" />}
                        </span>
                        <div className="min-w-0">
                          <p className="font-medium text-ink dark:text-white">{es ? category.nameEs : category.nameEn}</p>
                          <p className="text-[11px] text-muted dark:text-white/50">/{category.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted dark:text-white/60">{category.parent ? (es ? category.parent.nameEs : category.parent.nameEn) : "—"}</td>
                    <td className="px-4 py-3 text-xs">{category._count.products}</td>
                    <td className="px-4 py-3 text-xs">{units}</td>
                    <td className="px-4 py-3 text-xs">{category.position}</td>
                    <td className="px-4 py-3"><StatusBadge status={category.visible ? "ACTIVE" : "DRAFT"} locale={locale} /></td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {canEdit && <Link href={`/admin/categorias?edit=${category.id}`} className="inline-flex items-center gap-1 text-[10px] font-semibold text-copper"><Pencil className="h-3 w-3" /> {es ? "Editar" : "Edit"}</Link>}
                        {canEdit && <form action={toggleCategoryVisibilityAction}><input type="hidden" name="id" value={category.id} /><button type="submit" className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink/60 dark:text-white/60">{category.visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{category.visible ? (es ? "Ocultar" : "Hide") : (es ? "Mostrar" : "Show")}</button></form>}
                        {canDelete && <form action={deleteCategoryAction}><input type="hidden" name="id" value={category.id} /><button type="submit" disabled={category._count.products > 0 || category._count.children > 0} className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/categorias" params={{ q }} />
        </>
      )}
    </div>
  );
}
