import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const csv = (value: unknown) => {
  const text = value === null || value === undefined ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
};

const day = (value: string | null, fallback: Date) => {
  if (!value) return fallback;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? fallback : date;
};

export async function GET(request: Request) {
  await requirePermission("reports.export");
  const url = new URL(request.url);
  const type = url.searchParams.get("type") ?? "orders";
  const now = new Date();
  const from = day(url.searchParams.get("from"), new Date(now.getFullYear(), now.getMonth(), 1));
  const to = day(url.searchParams.get("to"), new Date(now.getFullYear(), now.getMonth() + 1, 0));
  const end = new Date(to);
  end.setHours(23, 59, 59, 999);

  let rows: string[][] = [];
  let filename = "reporte.csv";

  if (type === "products") {
    const items = await prisma.orderItem.findMany({
      where: { order: { paymentStatus: "PAID", createdAt: { gte: from, lte: end } } },
      include: { product: { include: { category: true } } },
      take: 5000
    });
    const grouped = new Map<string, { name: string; category: string; quantity: number; revenue: number; cost: number }>();
    for (const item of items) {
      const key = item.productId ?? item.name;
      const current = grouped.get(key) ?? { name: item.name, category: item.product?.category?.nameEs ?? "", quantity: 0, revenue: 0, cost: 0 };
      current.quantity += item.quantity;
      current.revenue += Number(item.unitPriceUsd) * item.quantity;
      current.cost += Number(item.costUsd) * item.quantity;
      grouped.set(key, current);
    }
    rows = [["producto", "categoria", "unidades", "ingresos_usd", "costo_usd", "margen_usd"], ...[...grouped.values()].map((item) => [item.name, item.category, String(item.quantity), item.revenue.toFixed(2), item.cost.toFixed(2), (item.revenue - item.cost).toFixed(2)])];
    filename = "productos.csv";
  } else if (type === "events") {
    const events = await prisma.event.findMany({
      where: { date: { gte: from, lte: end } },
      include: { request: true, customer: true, municipality: true, costs: true, quotes: true },
      orderBy: { date: "asc" }
    });
    rows = [["evento", "cliente", "fecha", "invitados", "total_usd", "anticipo_usd", "costos_usd", "margen_usd", "estado"], ...events.map((event) => {
      const costs = event.costs.reduce((sum, cost) => sum + Number(cost.amountUsd), 0);
      return [event.request.code, event.customer?.name ?? event.request.contactName, event.date.toISOString().slice(0, 10), String(event.guests), Number(event.totalUsd).toFixed(2), Number(event.depositUsd).toFixed(2), costs.toFixed(2), (Number(event.totalUsd) - costs).toFixed(2), event.status];
    })];
    filename = "eventos.csv";
  } else {
    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: from, lte: end } },
      include: { customer: true, municipality: true, items: true },
      orderBy: { createdAt: "asc" }
    });
    rows = [["codigo", "fecha", "cliente", "telefono", "municipio", "canal", "estado", "pago", "subtotal_usd", "descuento_usd", "envio_usd", "total_usd", "costo_usd", "margen_usd"], ...orders.map((order) => [
      order.code,
      order.createdAt.toISOString().slice(0, 10),
      order.customer?.name ?? order.buyerName,
      order.buyerPhone,
      order.municipality?.name ?? "",
      order.channel,
      order.status,
      order.paymentStatus,
      Number(order.subtotalUsd).toFixed(2),
      Number(order.discountUsd).toFixed(2),
      Number(order.shippingUsd).toFixed(2),
      Number(order.totalUsd).toFixed(2),
      Number(order.costUsd).toFixed(2),
      (Number(order.totalUsd) - Number(order.costUsd)).toFixed(2)
    ])];
    filename = "pedidos.csv";
  }

  const body = `\uFEFF${rows.map((row) => row.map(csv).join(",")).join("\r\n")}`;
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store"
    }
  });
}
