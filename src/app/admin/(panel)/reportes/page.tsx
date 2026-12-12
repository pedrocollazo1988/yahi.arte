import Link from "next/link";
import { BarChart3, CalendarDays, Download, FileText, TrendingUp, Wallet } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState, StatCard } from "@/components/admin/ui";
import { buttonGhostClass, Field, Input, Notice } from "@/components/admin/forms";

const dayKey = (date: Date) => date.toISOString().slice(0, 10);
const startOfMonth = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), 1));
};
const endOfToday = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999));
};
const parse = (value: string | undefined, fallback: Date) => {
  if (!value) return fallback;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? fallback : date;
};

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ from?: string; to?: string; saved?: string }> }) {
  await requirePermission("reports.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;
  const from = parse(params.from, startOfMonth());
  const to = parse(params.to, endOfToday());
  const end = new Date(to);
  end.setHours(23, 59, 59, 999);

  const [orders, events, refunds] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: { gte: from, lte: end } },
      include: { customer: true, items: { include: { product: { include: { category: true } } } } },
      orderBy: { createdAt: "asc" }
    }),
    prisma.event.findMany({
      where: { date: { gte: from, lte: end } },
      include: { request: true, customer: true, costs: true },
      orderBy: { date: "asc" }
    }),
    prisma.refund.aggregate({ _sum: { amountUsd: true }, where: { status: "approved", createdAt: { gte: from, lte: end } } })
  ]);

  const paid = orders.filter((order) => order.paymentStatus === "PAID" && order.status !== "CANCELLED");
  const revenue = paid.reduce((sum, order) => sum + Number(order.totalUsd), 0);
  const cost = paid.reduce((sum, order) => sum + Number(order.costUsd), 0);
  const margin = revenue - cost;
  const avgTicket = paid.length > 0 ? revenue / paid.length : 0;
  const refunded = Number(refunds._sum.amountUsd ?? 0);

  const byDay = new Map<string, { revenue: number; orders: number }>();
  for (const order of paid) {
    const key = dayKey(order.createdAt);
    const current = byDay.get(key) ?? { revenue: 0, orders: 0 };
    current.revenue += Number(order.totalUsd);
    current.orders += 1;
    byDay.set(key, current);
  }
  const daily = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b));
  const maxDay = Math.max(1, ...daily.map(([, value]) => value.revenue));

  const productMap = new Map<string, { name: string; category: string; quantity: number; revenue: number; cost: number }>();
  for (const order of paid) {
    for (const item of order.items) {
      const key = item.productId ?? item.name;
      const current = productMap.get(key) ?? { name: item.name, category: item.product?.category?.nameEs ?? "—", quantity: 0, revenue: 0, cost: 0 };
      current.quantity += item.quantity;
      current.revenue += Number(item.unitPriceUsd) * item.quantity;
      current.cost += Number(item.costUsd) * item.quantity;
      productMap.set(key, current);
    }
  }
  const topProducts = [...productMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 12);

  const customerMap = new Map<string, { name: string; orders: number; revenue: number }>();
  for (const order of paid) {
    const name = order.customer?.name ?? order.buyerName;
    const current = customerMap.get(name) ?? { name, orders: 0, revenue: 0 };
    current.orders += 1;
    current.revenue += Number(order.totalUsd);
    customerMap.set(name, current);
  }
  const topCustomers = [...customerMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10);

  const eventRows = events.map((event) => {
    const costs = event.costs.reduce((sum, entry) => sum + Number(entry.amountUsd), 0);
    return { ...event, costs, margin: Number(event.totalUsd) - costs };
  });
  const exportQuery = (type: string) => new URLSearchParams({ type, from: dayKey(from), to: dayKey(to) }).toString();
  const dateLabel = (date: Date) => new Intl.DateTimeFormat(es ? "es-CU" : "en", { day: "2-digit", month: "short" }).format(date);

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Reportes" : "Reports"}
        title={es ? "Ventas, márgenes y eventos" : "Sales, margins & events"}
        text={es ? "Analiza el período, revisa la rentabilidad y descarga el informe en PDF o los datos en CSV." : "Analyze the period, review profitability and download the PDF report or the CSV data."}
        actions={
          <>
            <a href={`/admin/reportes/pdf?${new URLSearchParams({ from: dayKey(from), to: dayKey(to), download: "1" })}`} className="inline-flex items-center gap-1.5 rounded-full bg-copper-solid px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90"><FileText className="h-3.5 w-3.5" /> {es ? "Informe PDF" : "PDF report"}</a>
            <Link href={`/admin/reportes/export?${exportQuery("orders")}`} className={buttonGhostClass}><Download className="h-3.5 w-3.5" /> {es ? "Pedidos CSV" : "Orders CSV"}</Link>
            <Link href={`/admin/reportes/export?${exportQuery("products")}`} className={buttonGhostClass}><Download className="h-3.5 w-3.5" /> {es ? "Productos CSV" : "Products CSV"}</Link>
          </>
        }
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Reporte actualizado." : "Report updated."}</Notice></div>}

      <AdminCard className="mb-5">
        <form method="get" className="flex flex-wrap items-end gap-3">
          <Field label={es ? "Desde" : "From"}><Input type="date" name="from" defaultValue={dayKey(from)} /></Field>
          <Field label={es ? "Hasta" : "To"}><Input type="date" name="to" defaultValue={dayKey(to)} /></Field>
          <button type="submit" className={buttonGhostClass}><CalendarDays className="h-3.5 w-3.5" /> {es ? "Aplicar período" : "Apply period"}</button>
        </form>
      </AdminCard>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={es ? "Ingresos pagados" : "Paid revenue"} value={formatPrice(revenue)} icon={<TrendingUp className="h-4 w-4" />} tone="success" />
        <StatCard label={es ? "Pedidos pagados" : "Paid orders"} value={String(paid.length)} hint={`${orders.length} ${es ? "pedidos totales" : "total orders"}`} icon={<BarChart3 className="h-4 w-4" />} />
        <StatCard label={es ? "Ticket medio" : "Average ticket"} value={formatPrice(avgTicket)} icon={<Wallet className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={es ? "Margen bruto" : "Gross margin"} value={formatPrice(margin)} hint={`${revenue > 0 ? ((margin / revenue) * 100).toFixed(1) : "0"}%`} icon={<BarChart3 className="h-4 w-4" />} tone={margin >= 0 ? "success" : "warning"} />
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Ventas por día" : "Sales by day"}</h2>
            {daily.length === 0 ? <p className="mt-3 text-sm text-muted dark:text-white/55">{es ? "Sin ventas pagadas en el período." : "No paid sales in the period."}</p> : (
              <div className="mt-4 flex h-48 items-end gap-1 overflow-x-auto">
                {daily.map(([key, value]) => (
                  <div key={key} className="flex min-w-8 flex-1 flex-col items-center gap-1">
                    <span className="text-[9px] text-muted dark:text-white/50">{formatPrice(value.revenue)}</span>
                    <div className="w-full rounded-t-lg bg-copper-solid/80" style={{ height: `${Math.max(4, (value.revenue / maxDay) * 150)}px` }} title={`${key}: ${formatPrice(value.revenue)}`} />
                    <span className="text-[9px] text-muted dark:text-white/50">{key.slice(5)}</span>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Productos con más ingresos" : "Top products by revenue"}</h2>
            {topProducts.length === 0 ? <p className="mt-3 text-sm text-muted dark:text-white/55">{es ? "Sin datos." : "No data."}</p> : (
              <div className="mt-3 overflow-x-auto">
                <AdminTable>
                  <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55"><tr><th className="px-3 py-2">{es ? "Producto" : "Product"}</th><th className="px-3 py-2">{es ? "Categoría" : "Category"}</th><th className="px-3 py-2">{es ? "Unidades" : "Units"}</th><th className="px-3 py-2 text-right">{es ? "Ingresos" : "Revenue"}</th><th className="px-3 py-2 text-right">{es ? "Margen" : "Margin"}</th></tr></thead>
                  <tbody className="divide-y divide-ink/5 dark:divide-white/5">{topProducts.map((product) => <tr key={product.name}><td className="px-3 py-2 text-xs font-medium">{product.name}</td><td className="px-3 py-2 text-xs text-muted dark:text-white/50">{product.category}</td><td className="px-3 py-2 text-xs">{product.quantity}</td><td className="px-3 py-2 text-right text-xs font-semibold">{formatPrice(product.revenue)}</td><td className="px-3 py-2 text-right text-xs">{formatPrice(product.revenue - product.cost)}</td></tr>)}</tbody>
                </AdminTable>
              </div>
            )}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Rentabilidad de eventos" : "Event profitability"}</h2>
            {eventRows.length === 0 ? <EmptyState title={es ? "Sin eventos en el período" : "No events in the period"} /> : (
              <div className="mt-3 overflow-x-auto">
                <AdminTable>
                  <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55"><tr><th className="px-3 py-2">{es ? "Evento" : "Event"}</th><th className="px-3 py-2">{es ? "Fecha" : "Date"}</th><th className="px-3 py-2 text-right">{es ? "Ingresos" : "Revenue"}</th><th className="px-3 py-2 text-right">{es ? "Costos" : "Costs"}</th><th className="px-3 py-2 text-right">{es ? "Margen" : "Margin"}</th></tr></thead>
                  <tbody className="divide-y divide-ink/5 dark:divide-white/5">{eventRows.map((event) => <tr key={event.id}><td className="px-3 py-2 text-xs">{event.request.code}<p className="text-xs text-muted">{event.customer?.name ?? event.request.contactName}</p></td><td className="px-3 py-2 text-xs">{dateLabel(event.date)}</td><td className="px-3 py-2 text-right text-xs">{formatPrice(Number(event.totalUsd))}</td><td className="px-3 py-2 text-right text-xs">{formatPrice(event.costs)}</td><td className={`px-3 py-2 text-right text-xs font-semibold ${event.margin >= 0 ? "text-emerald-700 dark:text-emerald-300" : "text-red-600"}`}>{formatPrice(event.margin)}</td></tr>)}</tbody>
                </AdminTable>
              </div>
            )}
            <Link href={`/admin/reportes/export?${exportQuery("events")}`} className="mt-3 inline-flex text-xs font-semibold text-copper"><Download className="h-3 w-3" /> {es ? "Exportar eventos" : "Export events"}</Link>
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Resumen del período" : "Period summary"}</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted dark:text-white/50">{es ? "Ingresos" : "Revenue"}</dt><dd className="font-semibold">{formatPrice(revenue)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted dark:text-white/50">{es ? "Costo de productos" : "Product cost"}</dt><dd>{formatPrice(cost)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted dark:text-white/50">{es ? "Reembolsos" : "Refunds"}</dt><dd className="text-red-600">{formatPrice(refunded)}</dd></div>
              <div className="flex justify-between border-t border-ink/8 pt-2 dark:border-white/10"><dt className="font-semibold">{es ? "Margen neto aprox." : "Approx. net margin"}</dt><dd className="font-semibold text-copper">{formatPrice(margin - refunded)}</dd></div>
            </dl>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Mejores clientes" : "Top customers"}</h2>
            {topCustomers.length === 0 ? <p className="mt-3 text-xs text-muted">{es ? "Sin datos." : "No data."}</p> : <div className="mt-3 divide-y divide-ink/5 text-xs dark:divide-white/5">{topCustomers.map((customer) => <div key={customer.name} className="flex justify-between py-2"><span>{customer.name}<span className="block text-xs text-muted">{customer.orders} {es ? "pedidos" : "orders"}</span></span><span className="font-semibold">{formatPrice(customer.revenue)}</span></div>)}</div>}
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}
