import Link from "next/link";
import { AlertTriangle, ArrowDownUp, Boxes, ClipboardCheck, History, Package, Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { adjustStockAction, createStockCountAction } from "@/app/admin/fase2-actions";
import { deleteStockCountAction } from "@/app/admin/gestion-actions";

export default async function InventoryPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; q?: string }> }) {
  await requirePermission("inventory.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const q = params.q?.trim() ?? "";

  const [products, movements, counts, stats] = await Promise.all([
    prisma.product.findMany({
      where: { deletedAt: null, ...(q ? { OR: [{ nameEs: { contains: q, mode: "insensitive" } }, { nameEn: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }] } : {}) },
      orderBy: [{ stock: "asc" }, { nameEs: "asc" }],
      take: 120,
      select: { id: true, sku: true, nameEs: true, nameEn: true, stock: true, lowStockThreshold: true, priceUsd: true, status: true, category: { select: { nameEs: true, nameEn: true } } }
    }),
    prisma.stockMovement.findMany({ orderBy: { createdAt: "desc" }, take: 25, include: { product: { select: { nameEs: true, nameEn: true, sku: true } }, user: { select: { name: true } } } }),
    prisma.stockCount.findMany({ orderBy: { date: "desc" }, take: 10, include: { items: true, user: { select: { name: true } } } }),
    Promise.all([
      prisma.product.count({ where: { deletedAt: null, status: "ACTIVE" } }),
      prisma.product.count({ where: { deletedAt: null, status: "ACTIVE", stock: 0 } }),
      prisma.product.count({ where: { deletedAt: null, status: "ACTIVE", stock: { lte: 8 } } }),
      prisma.product.aggregate({ _sum: { stock: true }, where: { deletedAt: null, status: "ACTIVE" } })
    ])
  ]);
  const [activeProducts, outOfStock, lowStock, totalUnits] = stats;
  const productNames = new Map(products.map((product) => [product.id, es ? product.nameEs : product.nameEn]));
  const dateLabel = (value: Date) => new Intl.DateTimeFormat(es ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value);

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Catálogo" : "Catalog"}
        title={es ? "Inventario y stock" : "Inventory & stock"}
        text={es ? "Consulta existencias, registra entradas y salidas y realiza conteos físicos." : "Check stock, record movements and perform physical counts."}
        actions={<Link href="/admin/productos" className={buttonGhostClass}>{es ? "Productos" : "Products"} <Package className="h-3.5 w-3.5" /></Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Inventario actualizado." : "Inventory updated."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{params.error === "negative" ? (es ? "El ajuste dejaría stock negativo." : "The adjustment would leave negative stock.") : (es ? "No se pudo completar la operación." : "The operation could not be completed.")}</Notice></div>}

      <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={es ? "Productos activos" : "Active products"} value={String(activeProducts)} icon={<Package className="h-4 w-4" />} />
        <StatCard label={es ? "Unidades" : "Units"} value={String(totalUnits._sum.stock ?? 0)} icon={<Boxes className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={es ? "Stock bajo" : "Low stock"} value={String(lowStock)} icon={<AlertTriangle className="h-4 w-4" />} tone="warning" />
        <StatCard label={es ? "Agotados" : "Out of stock"} value={String(outOfStock)} icon={<ArrowDownUp className="h-4 w-4" />} tone="warning" />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Existencias" : "Stock levels"}</h2>
            <form method="get" className="mt-3 flex gap-2">
              <Input name="q" defaultValue={q} placeholder={es ? "Producto o SKU…" : "Product or SKU…"} />
              <button type="submit" className={buttonGhostClass}>{es ? "Buscar" : "Search"}</button>
            </form>
            {products.length === 0 ? <p className="mt-4 text-sm text-muted dark:text-white/55">{es ? "Sin resultados." : "No results."}</p> : (
              <div className="mt-3 overflow-x-auto">
                <AdminTable>
                  <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55"><tr><th className="px-3 py-2">{es ? "Producto" : "Product"}</th><th className="px-3 py-2">{es ? "Categoría" : "Category"}</th><th className="px-3 py-2">{es ? "Stock" : "Stock"}</th><th className="px-3 py-2">{es ? "Mínimo" : "Low at"}</th><th className="px-3 py-2">{es ? "Estado" : "Status"}</th></tr></thead>
                  <tbody className="divide-y divide-ink/5 dark:divide-white/5">
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td className="px-3 py-2"><Link href={`/admin/productos/${product.id}`} className="text-xs font-semibold text-copper hover:underline">{es ? product.nameEs : product.nameEn}</Link><p className="text-[10px] font-mono text-muted">{product.sku}</p></td>
                        <td className="px-3 py-2 text-xs text-muted dark:text-white/50">{product.category ? (es ? product.category.nameEs : product.category.nameEn) : "—"}</td>
                        <td className={`px-3 py-2 text-sm font-bold ${product.stock === 0 ? "text-red-600" : product.stock <= product.lowStockThreshold ? "text-amber-700 dark:text-amber-300" : ""}`}>{product.stock}</td>
                        <td className="px-3 py-2 text-xs text-muted">{product.lowStockThreshold}</td>
                        <td className="px-3 py-2"><StatusBadge status={product.status} locale={locale} /></td>
                      </tr>
                    ))}
                  </tbody>
                </AdminTable>
              </div>
            )}
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><History className="h-4 w-4 text-copper" /> {es ? "Últimos movimientos" : "Recent movements"}</h2>
            {movements.length === 0 ? <p className="mt-3 text-sm text-muted dark:text-white/55">{es ? "Sin movimientos." : "No movements."}</p> : (
              <div className="mt-3 divide-y divide-ink/5 text-sm dark:divide-white/5">
                {movements.map((movement) => (
                  <div key={movement.id} className="flex items-center justify-between gap-3 py-2">
                    <div><p className="font-medium">{movement.product ? (es ? movement.product.nameEs : movement.product.nameEn) : "—"}</p><p className="text-[10px] text-muted dark:text-white/50">{movement.reason ?? movement.type} · {movement.user?.name ?? "—"} · {dateLabel(movement.createdAt)}</p></div>
                    <span className={`font-semibold ${movement.quantity >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-red-600"}`}>{movement.quantity > 0 ? "+" : ""}{movement.quantity}</span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Entrada o salida" : "Stock movement"}</h2>
            <form action={adjustStockAction} className="mt-3 space-y-3">
              <Field label={es ? "Producto" : "Product"}><Select name="productId" required defaultValue=""><option value="">{es ? "Seleccionar" : "Select"}</option>{products.map((product) => <option key={product.id} value={product.id}>{product.sku} · {es ? product.nameEs : product.nameEn} ({product.stock})</option>)}</Select></Field>
              <Field label={es ? "Cantidad (+ entrada / − salida)" : "Quantity (+ in / − out)"} hint={es ? "Usa números negativos para salidas." : "Use negative numbers for outgoing stock."}><Input name="quantity" type="number" step="1" required /></Field>
              <Field label={es ? "Motivo" : "Reason"}><Input name="reason" placeholder={es ? "Compra, merma, devolución…" : "Purchase, loss, return…"} /></Field>
              <button type="submit" className={buttonClass}><ArrowDownUp className="h-4 w-4" /> {es ? "Registrar movimiento" : "Record movement"}</button>
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><ClipboardCheck className="h-4 w-4 text-copper" /> {es ? "Conteo físico" : "Physical count"}</h2>
            <form action={createStockCountAction} className="mt-3 space-y-3">
              <Field label={es ? "Producto" : "Product"}><Select name="productId" required defaultValue=""><option value="">{es ? "Seleccionar" : "Select"}</option>{products.map((product) => <option key={product.id} value={product.id}>{product.sku} · {es ? product.nameEs : product.nameEn} ({product.stock})</option>)}</Select></Field>
              <Field label={es ? "Cantidad contada" : "Counted quantity"}><Input name="counted" type="number" min="0" step="1" required /></Field>
              <button type="submit" className={buttonGhostClass}><Plus className="h-3.5 w-3.5" /> {es ? "Guardar conteo" : "Save count"}</button>
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Conteos recientes" : "Recent counts"}</h2>
            {counts.length === 0 ? <p className="mt-3 text-xs text-muted">{es ? "Sin conteos." : "No counts."}</p> : (
              <div className="mt-3 space-y-2 text-xs">
                {counts.map((count) => <div key={count.id} className="rounded-xl bg-ivory px-3 py-2 dark:bg-white/5"><div className="flex items-start justify-between gap-2"><p className="font-semibold">{dateLabel(count.date)} · {count.user?.name ?? "—"}</p><form action={deleteStockCountAction}><input type="hidden" name="id" value={count.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{es ? "Borrar" : "Delete"}</button></form></div><p className="text-[10px] text-muted dark:text-white/50">{count.items.map((item) => `${productNames.get(item.productId) ?? item.productId}: ${item.counted} (${item.difference >= 0 ? "+" : ""}${item.difference})`).join(" · ")}</p></div>)}
              </div>
            )}
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}
