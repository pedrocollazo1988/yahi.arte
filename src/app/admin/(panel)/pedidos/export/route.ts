import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

const escape = (value: unknown) => `"${String(value ?? "").replaceAll('"', '""')}"`;

export async function GET(request: Request) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!hasPermission(auth, "orders.export")) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() ?? "";
  const status = searchParams.get("status") ?? "";
  const payment = searchParams.get("payment") ?? "";
  const where: Prisma.OrderWhereInput = {
    ...(status ? { status: status as never } : {}),
    ...(payment ? { paymentStatus: payment as never } : {}),
    ...(q ? { OR: [{ code: { contains: q, mode: "insensitive" } }, { buyerName: { contains: q, mode: "insensitive" } }, { buyerPhone: { contains: q } }] } : {})
  };

  const orders = await prisma.order.findMany({ where, include: { customer: true }, orderBy: { createdAt: "desc" }, take: 5000 });
  const rows = [
    ["codigo", "cliente", "telefono", "estado", "pago", "entrega", "total_usd", "creado"],
    ...orders.map((order) => [
      order.code,
      order.customer?.name ?? order.buyerName,
      order.buyerPhone,
      order.status,
      order.paymentStatus,
      order.deliveryDate?.toISOString().slice(0, 10) ?? "",
      Number(order.totalUsd).toFixed(2),
      order.createdAt.toISOString()
    ])
  ];
  const csv = "\uFEFF" + rows.map((row) => row.map(escape).join(",")).join("\n");
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pedidos-yahi-arte-${new Date().toISOString().slice(0, 10)}.csv"`
    }
  });
}
