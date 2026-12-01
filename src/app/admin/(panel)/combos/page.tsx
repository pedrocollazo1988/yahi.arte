import Link from "next/link";
import { Eye, Gift, Plus, Sparkles } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, Badge, EmptyState, StatCard } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { saveComboAction, toggleComboAction } from "@/app/admin/fase2-actions";
import { deleteComboAction } from "@/app/admin/gestion-actions";

export default async function CombosPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("combos.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;

  const [combos, occasions, products, stats] = await Promise.all([
    prisma.combo.findMany({ orderBy: [{ visible: "desc" }, { createdAt: "desc" }], include: { occasion: true, items: { include: { product: true } }, _count: { select: { items: true } } } }),
    prisma.occasion.findMany({ orderBy: { position: "asc" } }),
    prisma.product.findMany({ where: { status: "ACTIVE", deletedAt: null }, orderBy: { nameEs: "asc" }, select: { id: true, nameEs: true, nameEn: true, priceUsd: true } }),
    Promise.all([prisma.combo.count(), prisma.combo.count({ where: { visible: true } }), prisma.comboItem.count()])
  ]);
  const [total, visible, items] = stats;

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Catálogo" : "Catalog"}
        title={es ? "Combos y regalos" : "Gift sets & combos"}
        text={es ? "Crea conjuntos, define su precio y añade los productos que los componen." : "Create sets, set their price and add the products they contain."}
        actions={<Link href="/es/combos" target="_blank" className={buttonGhostClass}><Eye className="h-3.5 w-3.5" /> {es ? "Ver tienda" : "View store"}</Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Combo guardado." : "Combo saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo guardar. Revisa los datos." : "Could not save. Check the data."}</Notice></div>}

      <section className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label={es ? "Combos" : "Combos"} value={String(total)} icon={<Gift className="h-4 w-4" />} />
        <StatCard label={es ? "Visibles" : "Visible"} value={String(visible)} icon={<Eye className="h-4 w-4" />} tone="success" />
        <StatCard label={es ? "Productos incluidos" : "Included products"} value={String(items)} icon={<Sparkles className="h-4 w-4" />} tone="copper-deep" />
      </section>

      <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
        <AdminCard>
          <h2 className="font-serif text-xl">{es ? "Nuevo combo" : "New combo"}</h2>
          <form action={saveComboAction} className="mt-4 space-y-3">
            <Field label={es ? "Nombre ES" : "Name ES"}><Input name="nameEs" required /></Field>
            <Field label={es ? "Nombre EN" : "Name EN"}><Input name="nameEn" /></Field>
            <Field label="Slug"><Input name="slug" placeholder="combo-cumpleanos" /></Field>
            <Field label={es ? "Descripción ES" : "Description ES"}><Textarea name="descriptionEs" className="min-h-20" /></Field>
            <Field label={es ? "Descripción EN" : "Description EN"}><Textarea name="descriptionEn" className="min-h-20" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={es ? "Ocasión" : "Occasion"}><Select name="occasionId" defaultValue=""><option value="">{es ? "Ninguna" : "None"}</option>{occasions.map((occasion) => <option key={occasion.id} value={occasion.id}>{es ? occasion.nameEs : occasion.nameEn}</option>)}</Select></Field>
              <Field label={es ? "Nivel" : "Level"}><Select name="level" defaultValue="special"><option value="essential">essential</option><option value="special">special</option><option value="premium">premium</option><option value="deluxe">deluxe</option></Select></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={es ? "Precio (USD)" : "Price (USD)"}><Input name="priceUsd" type="number" min="0" step="0.01" /></Field>
              <Field label={es ? "Modo" : "Mode"}><Select name="pricingMode" defaultValue="fixed"><option value="fixed">{es ? "Fijo" : "Fixed"}</option><option value="builder">{es ? "Constructor" : "Builder"}</option></Select></Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label={es ? "Válido desde" : "Valid from"}><Input type="date" name="validFrom" /></Field>
              <Field label={es ? "Válido hasta" : "Valid to"}><Input type="date" name="validTo" /></Field>
            </div>
            <Checkbox name="visible" label={es ? "Visible en la tienda" : "Visible in store"} defaultChecked />
            <button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Crear combo" : "Create combo"}</button>
          </form>
        </AdminCard>

        <div className="space-y-3">
          {combos.length === 0 ? <EmptyState title={es ? "Sin combos" : "No combos"} /> : combos.map((combo) => (
            <AdminCard key={combo.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2"><h2 className="font-serif text-xl">{es ? combo.nameEs : combo.nameEn}</h2><Badge tone={combo.visible ? "success" : "neutral"}>{combo.visible ? (es ? "Visible" : "Visible") : (es ? "Oculto" : "Hidden")}</Badge></div>
                  <p className="mt-1 text-[11px] text-muted dark:text-white/50">{combo.slug} · {combo.level} · {combo._count.items} {es ? "productos" : "products"} · {combo.priceUsd ? formatPrice(Number(combo.priceUsd)) : (es ? "precio por componentes" : "component pricing")}</p>
                </div>
                <div className="flex items-center gap-2">
                  <form action={toggleComboAction}><input type="hidden" name="id" value={combo.id} /><button type="submit" className="text-[10px] font-semibold text-copper">{combo.visible ? (es ? "Ocultar" : "Hide") : (es ? "Mostrar" : "Show")}</button></form>
                  <Link href={`/admin/combos/${combo.id}`} className="text-[10px] font-semibold text-copper">{es ? "Editar" : "Edit"}</Link>
                  <form action={deleteComboAction}><input type="hidden" name="id" value={combo.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{es ? "Borrar" : "Delete"}</button></form>
                </div>
              </div>
              {combo.items.length > 0 && <p className="mt-2 text-xs text-ink/60 dark:text-white/55">{combo.items.map((item) => `${item.quantity}× ${es ? item.product.nameEs : item.product.nameEn}`).join(" · ")}</p>}
            </AdminCard>
          ))}
        </div>
      </div>
    </div>
  );
}
