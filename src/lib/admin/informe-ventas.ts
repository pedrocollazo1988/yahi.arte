import "server-only";
import { prisma } from "@/lib/prisma";
import { createReport } from "@/lib/pdf-report";
import { addDaysYmd, cubaToDate, cubaYmd } from "@/lib/cuba-time";
import { statusLabel } from "@/lib/status-labels";

const money = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const shortDay = (ymd: string) => new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(`${ymd}T12:00:00Z`));
const longDay = (ymd: string) => new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${ymd}T12:00:00Z`));

/** Período por defecto: del día 1 del mes en curso a hoy (hora de Cuba). */
export function reportPeriod(fromText?: string | null, toText?: string | null) {
  const today = cubaYmd(new Date());
  const valid = (value?: string | null) => (value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null);
  let from = valid(fromText) ?? `${today.slice(0, 8)}01`;
  let to = valid(toText) ?? today;
  if (from > to) [from, to] = [to, from];
  return { from, to, start: cubaToDate(from), end: cubaToDate(addDaysYmd(to, 1)) };
}

/** Informe de ventas del período en PDF: indicadores, ventas por día, productos, pagos, clientes, eventos y pedidos. */
export async function createSalesReportPdf(fromText?: string | null, toText?: string | null) {
  const { from, to, start, end } = reportPeriod(fromText, toText);
  const range = { gte: start, lt: end };
  const [orders, events, refunds] = await Promise.all([
    prisma.order.findMany({
      where: { createdAt: range },
      include: { customer: true, items: { include: { product: { include: { category: true } } } }, payments: { include: { method: true } } },
      orderBy: { createdAt: "asc" }
    }),
    prisma.event.findMany({ where: { date: range }, include: { request: true, customer: true, costs: true }, orderBy: { date: "asc" } }),
    prisma.refund.aggregate({ _sum: { amountUsd: true }, where: { status: "approved", createdAt: range } })
  ]);

  const paid = orders.filter((order) => order.paymentStatus === "PAID" && order.status !== "CANCELLED");
  const cancelled = orders.filter((order) => order.status === "CANCELLED");
  const revenue = paid.reduce((sum, order) => sum + Number(order.totalUsd), 0);
  const cost = paid.reduce((sum, order) => sum + Number(order.costUsd), 0);
  const discounts = paid.reduce((sum, order) => sum + Number(order.discountUsd), 0);
  const shipping = paid.reduce((sum, order) => sum + Number(order.shippingUsd), 0);
  const refunded = Number(refunds._sum.amountUsd ?? 0);
  const margin = revenue - cost;
  const pending = orders.filter((order) => order.paymentStatus !== "PAID" && order.status !== "CANCELLED");
  const pendingAmount = pending.reduce((sum, order) => sum + Number(order.totalUsd), 0);

  const report = await createReport({
    title: "Informe de ventas",
    subtitle: `Del ${longDay(from)} al ${longDay(to)} · Hora de Cuba, importes en USD`
  });

  report.kpis([
    { label: "Ingresos cobrados", value: money(revenue), hint: `${paid.length} pedidos cobrados`, tone: "success" },
    { label: "Ticket medio", value: money(paid.length ? revenue / paid.length : 0), hint: `${orders.length} pedidos en total` },
    { label: "Margen bruto", value: money(margin), hint: `${revenue > 0 ? ((margin / revenue) * 100).toFixed(1) : "0.0"}% sobre ingresos`, tone: margin >= 0 ? "success" : "warning" },
    { label: "Pendiente de cobro", value: money(pendingAmount), hint: `${pending.length} pedidos sin cobrar`, tone: "warning" },
    { label: "Descuentos aplicados", value: money(discounts) },
    { label: "Envíos cobrados", value: money(shipping) },
    { label: "Reembolsos", value: money(refunded), tone: refunded > 0 ? "warning" : undefined },
    { label: "Cancelados", value: String(cancelled.length), hint: `${events.length} eventos en el período` }
  ]);

  // Ventas por día (todos los días del período si caben; si no, solo los días con ventas).
  const byDay = new Map<string, { revenue: number; orders: number }>();
  for (const order of paid) {
    const key = cubaYmd(order.createdAt);
    const current = byDay.get(key) ?? { revenue: 0, orders: 0 };
    current.revenue += Number(order.totalUsd);
    current.orders += 1;
    byDay.set(key, current);
  }
  const days: string[] = [];
  for (let day = from; day <= to && days.length < 62; day = addDaysYmd(day, 1)) days.push(day);
  const series = days.length < 62 ? days : [...byDay.keys()].sort();
  report.section("Ventas cobradas por día");
  report.bars(series.map((day) => ({ label: shortDay(day), value: byDay.get(day)?.revenue ?? 0, display: money(byDay.get(day)?.revenue ?? 0).replace(".00", "") })));
  const dailyRows = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b));
  report.table(
    [{ label: "Día", width: 2 }, { label: "Pedidos cobrados", width: 1, align: "right" }, { label: "Ingresos", width: 1, align: "right" }, { label: "% del período", width: 1, align: "right" }],
    dailyRows.map(([day, value]) => [longDay(day), String(value.orders), money(value.revenue), `${revenue ? ((value.revenue / revenue) * 100).toFixed(1) : "0.0"}%`]),
    { empty: "Sin ventas cobradas en el período.", totals: dailyRows.length ? ["Total", String(paid.length), money(revenue), "100%"] : undefined }
  );

  // Productos
  const productMap = new Map<string, { name: string; category: string; quantity: number; revenue: number; cost: number }>();
  for (const order of paid) {
    for (const item of order.items) {
      const key = item.productId ?? item.name;
      const current = productMap.get(key) ?? { name: item.name, category: item.product?.category?.nameEs ?? "-", quantity: 0, revenue: 0, cost: 0 };
      current.quantity += item.quantity;
      current.revenue += Number(item.unitPriceUsd) * item.quantity;
      current.cost += Number(item.costUsd) * item.quantity;
      productMap.set(key, current);
    }
  }
  const products = [...productMap.values()].sort((a, b) => b.revenue - a.revenue);
  const sum = (key: "quantity" | "revenue" | "cost") => products.reduce((total, product) => total + product[key], 0);
  report.section("Productos vendidos", products.length > 30 ? "Los 30 con más ingresos" : undefined);
  report.table(
    [{ label: "Producto", width: 3 }, { label: "Categoría", width: 1.4 }, { label: "Uds.", width: 0.6, align: "right" }, { label: "Ingresos", width: 1, align: "right" }, { label: "Costo", width: 1, align: "right" }, { label: "Margen", width: 1, align: "right" }],
    products.slice(0, 30).map((product) => [product.name, product.category, String(product.quantity), money(product.revenue), money(product.cost), money(product.revenue - product.cost)]),
    { totals: products.length ? ["Total", "", String(sum("quantity")), money(sum("revenue")), money(sum("cost")), money(sum("revenue") - sum("cost"))] : undefined }
  );

  // Cobros por método
  const methods = new Map<string, { count: number; amount: number }>();
  for (const order of paid) {
    for (const payment of order.payments.filter((entry) => entry.status === "PAID")) {
      const current = methods.get(payment.method.nameEs) ?? { count: 0, amount: 0 };
      current.count += 1;
      current.amount += Number(payment.amountUsd);
      methods.set(payment.method.nameEs, current);
    }
  }
  report.section("Cobros por forma de pago");
  report.table(
    [{ label: "Forma de pago", width: 2.4 }, { label: "Cobros", width: 1, align: "right" }, { label: "Importe", width: 1, align: "right" }],
    [...methods.entries()].sort((a, b) => b[1].amount - a[1].amount).map(([name, value]) => [name, String(value.count), money(value.amount)]),
    { empty: "Sin cobros registrados en el período." }
  );

  // Estado de los pedidos
  const byStatus = new Map<string, { count: number; amount: number }>();
  for (const order of orders) {
    const current = byStatus.get(order.status) ?? { count: 0, amount: 0 };
    current.count += 1;
    current.amount += Number(order.totalUsd);
    byStatus.set(order.status, current);
  }
  report.section("Pedidos por estado");
  report.table(
    [{ label: "Estado", width: 2.4 }, { label: "Pedidos", width: 1, align: "right" }, { label: "Importe", width: 1, align: "right" }],
    [...byStatus.entries()].map(([status, value]) => [statusLabel(status, "es"), String(value.count), money(value.amount)]),
    { totals: orders.length ? ["Total", String(orders.length), money(orders.reduce((total, order) => total + Number(order.totalUsd), 0))] : undefined }
  );

  // Clientes
  const customerMap = new Map<string, { name: string; phone: string; orders: number; revenue: number }>();
  for (const order of paid) {
    const name = order.customer?.name ?? order.buyerName;
    const current = customerMap.get(name) ?? { name, phone: order.buyerPhone, orders: 0, revenue: 0 };
    current.orders += 1;
    current.revenue += Number(order.totalUsd);
    customerMap.set(name, current);
  }
  report.section("Mejores clientes");
  report.table(
    [{ label: "Cliente", width: 2.4 }, { label: "Teléfono", width: 1.4 }, { label: "Pedidos", width: 0.8, align: "right" }, { label: "Importe", width: 1, align: "right" }],
    [...customerMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 15).map((customer) => [customer.name, customer.phone, String(customer.orders), money(customer.revenue)])
  );

  // Eventos
  const eventRows = events.map((event) => {
    const costs = event.costs.reduce((total, entry) => total + Number(entry.amountUsd), 0);
    return [event.request.code, event.customer?.name ?? event.request.contactName, shortDay(cubaYmd(event.date)), money(Number(event.totalUsd)), money(costs), money(Number(event.totalUsd) - costs)];
  });
  report.section("Rentabilidad de eventos");
  report.table(
    [{ label: "Evento", width: 1.2 }, { label: "Cliente", width: 2 }, { label: "Fecha", width: 0.9 }, { label: "Ingresos", width: 1, align: "right" }, { label: "Costos", width: 1, align: "right" }, { label: "Margen", width: 1, align: "right" }],
    eventRows,
    { empty: "Sin eventos en el período." }
  );

  // Resumen y detalle
  report.section("Resumen económico");
  report.lines([
    ["Ingresos cobrados", money(revenue)],
    ["Costo de productos", cost ? `-${money(cost)}` : money(0)],
    ["Reembolsos aprobados", refunded ? `-${money(refunded)}` : money(0)],
    ["Margen neto aproximado", money(margin - refunded), true]
  ]);

  report.section("Detalle de pedidos del período");
  report.table(
    [{ label: "Pedido", width: 1.1 }, { label: "Fecha", width: 0.9 }, { label: "Cliente", width: 2 }, { label: "Estado", width: 1.2 }, { label: "Pago", width: 1 }, { label: "Total", width: 0.9, align: "right" }],
    orders.map((order) => [order.code, shortDay(cubaYmd(order.createdAt)), order.customer?.name ?? order.buyerName, statusLabel(order.status, "es"), statusLabel(order.paymentStatus, "es"), money(Number(order.totalUsd))])
  );

  return { bytes: await report.save(), filename: `informe-ventas-${from}_${to}.pdf` };
}
