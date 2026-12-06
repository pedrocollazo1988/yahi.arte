import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Eye, EyeOff, Gift, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, AdminTable, Badge, EmptyState, StatCard } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { ListSearch, Pagination } from "@/components/admin/list-tools";
import { MediaUpload } from "@/components/admin/media-upload";
import { saveComboAction, toggleComboAction } from "@/app/admin/fase2-actions";
import { deleteComboAction } from "@/app/admin/gestion-actions";

const PAGE_SIZE = 10;

export default async function CombosPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string; edit?: string; new?: string; saved?: string; error?: string }> }) {
  await requirePermission("combos.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const page = Math.max(1, Number(params.page) || 1);
  const editingId = params.edit?.trim();
  const isNew = params.new === "1";

  const where: Prisma.ComboWhereInput = q ? { OR: [{ nameEs: { contains: q, mode: "insensitive" } }, { nameEn: { contains: q, mode: "insensitive" } }, { slug: { contains: q, mode: "insensitive" } }] } : {};
  const [combos, total, visibleCount, itemsCount, occasions, editing] = await Promise.all([
    prisma.combo.findMany({ where, orderBy: [{ visible: "desc" }, { createdAt: "desc" }], include: { occasion: true, _count: { select: { items: true } } }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.combo.count({ where }),
    prisma.combo.count({ where: { visible: true } }),
    prisma.comboItem.count(),
    prisma.occasion.findMany({ orderBy: { position: "asc" } }),
    editingId ? prisma.combo.findUnique({ where: { id: editingId } }) : Promise.resolve(null)
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Catálogo" : "Catalog"}
        title={es ? "Combos y regalos" : "Gift sets & combos"}
        text={es ? "Crea conjuntos, define sus precios y añade los productos que los componen." : "Create sets, set their prices and add the products they contain."}
        actions={<Link href="/es/combos" target="_blank" className={buttonGhostClass}><Eye className="h-3.5 w-3.5" /> {es ? "Ver tienda" : "View store"}</Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Combo guardado." : "Combo saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo guardar. Revisa los datos." : "Could not save. Check the data."}</Notice></div>}

      <section className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label={es ? "Combos" : "Combos"} value={String(total)} icon={<Gift className="h-4 w-4" />} />
        <StatCard label={es ? "Visibles" : "Visible"} value={String(visibleCount)} icon={<Eye className="h-4 w-4" />} tone="success" />
        <StatCard label={es ? "Productos incluidos" : "Included products"} value={String(itemsCount)} icon={<Package className="h-4 w-4" />} tone="copper-deep" />
      </section>

      <ListSearch action="/admin/combos" q={q} placeholder={es ? "Buscar combo…" : "Search combo…"}>
        <Link href="/admin/combos?new=1" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Nuevo" : "New"}</Link>
      </ListSearch>

      {(isNew || editing) && (
        <AdminCard className="mb-5">
          <h2 className="mb-4 font-serif text-xl">{editing ? (es ? "Editar combo" : "Edit combo") : (es ? "Nuevo combo" : "New combo")}</h2>
          <form action={saveComboAction} className="grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="id" value={editing?.id ?? ""} />
            <Field label={es ? "Nombre ES" : "Name ES"}><Input name="nameEs" defaultValue={editing?.nameEs ?? ""} required /></Field>
            <Field label={es ? "Nombre EN" : "Name EN"}><Input name="nameEn" defaultValue={editing?.nameEn ?? ""} /></Field>
            <Field label="Slug"><Input name="slug" defaultValue={editing?.slug ?? ""} placeholder="combo-cumpleanos" /></Field>
            <Field label={es ? "Ocasión" : "Occasion"}><Select name="occasionId" defaultValue={editing?.occasionId ?? ""}><option value="">{es ? "Ninguna" : "None"}</option>{occasions.map((occasion) => <option key={occasion.id} value={occasion.id}>{es ? occasion.nameEs : occasion.nameEn}</option>)}</Select></Field>
            <Field label={es ? "Descripción ES" : "Description ES"} className="sm:col-span-2"><Textarea name="descriptionEs" defaultValue={editing?.descriptionEs ?? ""} className="min-h-20" /></Field>
            <Field label={es ? "Descripción EN" : "Description EN"} className="sm:col-span-2"><Textarea name="descriptionEn" defaultValue={editing?.descriptionEn ?? ""} className="min-h-20" /></Field>
            <Field label={es ? "Precio Esencial (USD)" : "Essential price (USD)"}><Input name="priceEssentialUsd" type="number" min="0" step="0.01" defaultValue={editing?.priceEssentialUsd ? Number(editing.priceEssentialUsd) : ""} /></Field>
            <Field label={es ? "Precio Especial (USD)" : "Special price (USD)"}><Input name="priceUsd" type="number" min="0" step="0.01" defaultValue={editing?.priceUsd ? Number(editing.priceUsd) : ""} /></Field>
            <Field label={es ? "Precio Premium (USD)" : "Premium price (USD)"}><Input name="pricePremiumUsd" type="number" min="0" step="0.01" defaultValue={editing?.pricePremiumUsd ? Number(editing.pricePremiumUsd) : ""} /></Field>
            <Field label={es ? "Nivel" : "Level"}><Select name="level" defaultValue={editing?.level ?? "special"}><option value="essential">essential</option><option value="special">special</option><option value="premium">premium</option><option value="deluxe">deluxe</option></Select></Field>
            <div className="sm:col-span-2"><MediaUpload blobEnabled={Boolean(process.env.BLOB_READ_WRITE_TOKEN)} name="imageUrl" kind="image" defaultValue={editing?.imageUrl ?? undefined} label={es ? "Imagen del combo" : "Combo image"} hint={es ? "Se recorta a 4:3 en la tarjeta sin deformarse." : "Cropped to 4:3 in the card without distortion."} /></div>
            <Field label="Icon"><Input name="icon" defaultValue={editing?.icon ?? "gift"} /></Field>
            <Field label="Tone"><Input name="tone" defaultValue={editing?.tone ?? "sand"} /></Field>
            <Field label={es ? "Válido desde" : "Valid from"}><Input type="date" name="validFrom" defaultValue={editing?.validFrom ? editing.validFrom.toISOString().slice(0, 10) : ""} /></Field>
            <Field label={es ? "Válido hasta" : "Valid to"}><Input type="date" name="validTo" defaultValue={editing?.validTo ? editing.validTo.toISOString().slice(0, 10) : ""} /></Field>
            <div className="flex items-center pt-6"><Checkbox name="visible" label={es ? "Visible en la tienda" : "Visible in store"} defaultChecked={editing?.visible ?? true} /></div>
            <div className="flex items-center gap-2 sm:col-span-2">
              <button type="submit" className={buttonClass}>{es ? "Guardar combo" : "Save combo"}</button>
              <Link href="/admin/combos" className={buttonGhostClass}>{es ? "Cancelar" : "Cancel"}</Link>
            </div>
          </form>
        </AdminCard>
      )}

      {combos.length === 0 ? <EmptyState title={es ? "Sin combos" : "No combos"} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr><th className="px-4 py-3">{es ? "Combo" : "Combo"}</th><th className="px-4 py-3">{es ? "Productos" : "Products"}</th><th className="px-4 py-3">{es ? "Precio" : "Price"}</th><th className="px-4 py-3">{es ? "Estado" : "Status"}</th><th className="px-4 py-3 text-right">{es ? "Acciones" : "Actions"}</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {combos.map((combo) => (
                <tr key={combo.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3"><p className="font-medium text-ink dark:text-white">{es ? combo.nameEs : combo.nameEn}</p><p className="text-[11px] text-muted dark:text-white/50">{combo.slug} · {combo.level}{combo.occasion ? ` · ${es ? combo.occasion.nameEs : combo.occasion.nameEn}` : ""}</p></td>
                  <td className="px-4 py-3 text-xs">{combo._count.items}</td>
                  <td className="px-4 py-3 text-xs font-semibold">{combo.priceUsd ? formatPrice(Number(combo.priceUsd)) : "—"}</td>
                  <td className="px-4 py-3"><Badge tone={combo.visible ? "success" : "neutral"}>{combo.visible ? (es ? "Visible" : "Visible") : (es ? "Oculto" : "Hidden")}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <Link href={`/admin/combos/${combo.id}`} className="inline-flex items-center gap-1 text-[10px] font-semibold text-copper"><Package className="h-3 w-3" /> {es ? "Productos" : "Products"}</Link>
                      <Link href={`/admin/combos?edit=${combo.id}`} className="inline-flex items-center gap-1 text-[10px] font-semibold text-copper"><Pencil className="h-3 w-3" /> {es ? "Editar" : "Edit"}</Link>
                      <form action={toggleComboAction}><input type="hidden" name="id" value={combo.id} /><button type="submit" className="inline-flex items-center gap-1 text-[10px] font-semibold text-ink/60 dark:text-white/60">{combo.visible ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}{combo.visible ? (es ? "Ocultar" : "Hide") : (es ? "Mostrar" : "Show")}</button></form>
                      <form action={deleteComboAction}><input type="hidden" name="id" value={combo.id} /><button type="submit" className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-600"><Trash2 className="h-3 w-3" /> {es ? "Borrar" : "Delete"}</button></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/combos" params={{ q }} />
        </>
      )}
    </div>
  );
}
