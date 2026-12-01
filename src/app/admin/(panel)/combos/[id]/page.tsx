import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, Badge, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { addComboItemAction, removeComboItemAction, saveComboAction } from "@/app/admin/fase2-actions";

export default async function ComboDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("combos.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const { id } = await params;
  const query = await searchParams;
  const [combo, occasions, products] = await Promise.all([
    prisma.combo.findUnique({ where: { id }, include: { occasion: true, items: { include: { product: true, variant: true } } } }),
    prisma.occasion.findMany({ orderBy: { position: "asc" } }),
    prisma.product.findMany({ where: { status: "ACTIVE", deletedAt: null }, orderBy: { nameEs: "asc" }, select: { id: true, nameEs: true, nameEn: true, priceUsd: true } })
  ]);
  if (!combo) notFound();

  return (
    <div>
      <Link href="/admin/combos" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-copper dark:text-white/55"><ArrowLeft className="h-3.5 w-3.5" /> {es ? "Combos" : "Combos"}</Link>
      <AdminPageHeader eyebrow={combo.slug} title={es ? combo.nameEs : combo.nameEn} text={combo.priceUsd ? formatPrice(Number(combo.priceUsd)) : es ? "Precio calculado por componentes" : "Component-based pricing"} actions={<><Badge tone={combo.visible ? "success" : "neutral"}>{combo.visible ? (es ? "Visible" : "Visible") : (es ? "Oculto" : "Hidden")}</Badge><StatusBadge status={combo.visible ? "ACTIVE" : "DRAFT"} locale={locale} /></>} />

      {query.saved && <div className="mb-4"><Notice tone="success">{es ? "Combo actualizado." : "Combo updated."}</Notice></div>}
      {query.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo guardar. Revisa los datos." : "Could not save. Check the data."}</Notice></div>}

      <div className="grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <AdminCard>
          <h2 className="font-serif text-xl">{es ? "Datos del combo" : "Combo details"}</h2>
          <form action={saveComboAction} className="mt-4 grid gap-3 sm:grid-cols-2">
            <input type="hidden" name="id" value={combo.id} />
            <Field label={es ? "Nombre ES" : "Name ES"}><Input name="nameEs" defaultValue={combo.nameEs} required /></Field>
            <Field label={es ? "Nombre EN" : "Name EN"}><Input name="nameEn" defaultValue={combo.nameEn} /></Field>
            <Field label="Slug"><Input name="slug" defaultValue={combo.slug} /></Field>
            <Field label={es ? "Nivel" : "Level"}><Select name="level" defaultValue={combo.level}><option value="essential">essential</option><option value="special">special</option><option value="premium">premium</option><option value="deluxe">deluxe</option></Select></Field>
            <Field label={es ? "Precio (USD)" : "Price (USD)"}><Input name="priceUsd" type="number" min="0" step="0.01" defaultValue={combo.priceUsd ? Number(combo.priceUsd) : ""} /></Field>
            <Field label={es ? "Ocasión" : "Occasion"}><Select name="occasionId" defaultValue={combo.occasionId ?? ""}><option value="">{es ? "Ninguna" : "None"}</option>{occasions.map((occasion) => <option key={occasion.id} value={occasion.id}>{es ? occasion.nameEs : occasion.nameEn}</option>)}</Select></Field>
            <Field label={es ? "Descripción ES" : "Description ES"} className="sm:col-span-2"><Textarea name="descriptionEs" defaultValue={combo.descriptionEs} /></Field>
            <Field label={es ? "Descripción EN" : "Description EN"} className="sm:col-span-2"><Textarea name="descriptionEn" defaultValue={combo.descriptionEn} /></Field>
            <Field label={es ? "Válido desde" : "Valid from"}><Input type="date" name="validFrom" defaultValue={combo.validFrom ? combo.validFrom.toISOString().slice(0, 10) : ""} /></Field>
            <Field label={es ? "Válido hasta" : "Valid to"}><Input type="date" name="validTo" defaultValue={combo.validTo ? combo.validTo.toISOString().slice(0, 10) : ""} /></Field>
            <div className="sm:col-span-2"><Checkbox name="visible" label={es ? "Visible en la tienda" : "Visible in store"} defaultChecked={combo.visible} /></div>
            <div className="sm:col-span-2"><button type="submit" className={buttonClass}>{es ? "Guardar cambios" : "Save changes"}</button></div>
          </form>
        </AdminCard>

        <div className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Productos incluidos" : "Included products"}</h2>
            <div className="mt-3 divide-y divide-ink/5 dark:divide-white/5">
              {combo.items.length === 0 ? <p className="py-3 text-sm text-muted dark:text-white/55">{es ? "Añade el primer producto." : "Add the first product."}</p> : combo.items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                  <div><p className="font-medium">{item.quantity}× {es ? item.product.nameEs : item.product.nameEn}</p><p className="text-[10px] text-muted dark:text-white/50">{formatPrice(Number(item.product.priceUsd))} · {item.product.sku}</p></div>
                  <form action={removeComboItemAction}><input type="hidden" name="id" value={item.id} /><input type="hidden" name="comboId" value={combo.id} /><button type="submit" className="text-red-600"><Trash2 className="h-3.5 w-3.5" /></button></form>
                </div>
              ))}
            </div>
            <form action={addComboItemAction} className="mt-4 flex flex-wrap items-end gap-2">
              <input type="hidden" name="comboId" value={combo.id} />
              <Field label={es ? "Producto" : "Product"} className="min-w-48 flex-1"><Select name="productId" required defaultValue=""><option value="">{es ? "Seleccionar" : "Select"}</option>{products.map((product) => <option key={product.id} value={product.id}>{es ? product.nameEs : product.nameEn} · {formatPrice(Number(product.priceUsd))}</option>)}</Select></Field>
              <Field label={es ? "Cantidad" : "Quantity"}><Input name="quantity" type="number" min="1" step="1" defaultValue="1" className="w-24" /></Field>
              <button type="submit" className={buttonGhostClass}><Plus className="h-3.5 w-3.5" /> {es ? "Añadir" : "Add"}</button>
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Resumen" : "Summary"}</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted dark:text-white/50">{es ? "Valor de productos" : "Product value"}</dt><dd className="font-semibold">{formatPrice(combo.items.reduce((sum, item) => sum + Number(item.product.priceUsd) * item.quantity, 0))}</dd></div>
              <div className="flex justify-between"><dt className="text-muted dark:text-white/50">{es ? "Precio del combo" : "Combo price"}</dt><dd className="font-semibold text-copper">{combo.priceUsd ? formatPrice(Number(combo.priceUsd)) : "—"}</dd></div>
              <div className="flex justify-between"><dt className="text-muted dark:text-white/50">{es ? "Ahorro" : "Saving"}</dt><dd className="font-semibold text-emerald-600">{combo.priceUsd ? formatPrice(Math.max(0, combo.items.reduce((sum, item) => sum + Number(item.product.priceUsd) * item.quantity, 0) - Number(combo.priceUsd))) : "—"}</dd></div>
            </dl>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
