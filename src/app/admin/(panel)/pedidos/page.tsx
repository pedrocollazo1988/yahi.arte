import Link from "next/link";
import { Download, Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminPageHeader } from "@/components/admin/ui";
import TablaPedidos, { type FilaPedido } from "./tabla-pedidos";

const statuses = ["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW", "PAID", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];
const payments = ["PENDING", "REVIEW", "PAID", "FAILED", "REFUNDED", "PARTIAL"];
const LIMIT = 5000;

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const auth = await requirePermission("orders.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";

  const orders = await prisma.order.findMany({
    select: {
      id: true, code: true, isDemo: true, buyerName: true, buyerPhone: true, buyerEmail: true, orderType: true, channel: true,
      status: true, paymentStatus: true, deliveryDate: true, totalUsd: true, createdAt: true,
      customer: { select: { name: true, phone: true, email: true } },
      municipality: { select: { name: true } }
    },
    orderBy: { createdAt: "desc" },
    take: LIMIT
  });

  const rows: FilaPedido[] = orders.map((o) => ({
    id: o.id,
    code: o.code,
    isDemo: o.isDemo,
    customer: o.customer?.name ?? o.buyerName ?? "",
    phone: o.buyerPhone ?? o.customer?.phone ?? "",
    email: o.buyerEmail ?? o.customer?.email ?? "",
    type: o.orderType,
    channel: o.channel,
    status: o.status,
    payment: o.paymentStatus,
    deliveryDate: o.deliveryDate?.toISOString() ?? null,
    place: o.municipality?.name ?? "",
    total: Number(o.totalUsd),
    createdAt: o.createdAt.toISOString()
  }));

  return (
    <div>
      <AdminPageHeader
        eyebrow={adminT(locale, "group.sales")}
        title={adminT(locale, "orders.title")}
        text={adminT(locale, "orders.subtitle")}
        actions={
          <>
            <Link href="/admin/pedidos/export" className="inline-flex h-9 items-center gap-2 rounded-full border border-ink/10 bg-white px-3 text-xs font-semibold dark:border-white/10 dark:bg-white/5">
              <Download className="h-3.5 w-3.5" /> CSV
            </Link>
            <Link href="/admin/pedidos/nuevo" className="inline-flex h-9 items-center gap-2 rounded-full bg-copper-solid px-4 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> {adminT(locale, "orders.new")}
            </Link>
          </>
        }
      />
      <TablaPedidos rows={rows} locale={locale} statuses={statuses} payments={payments} canDelete={hasPermission(auth, "orders.delete")} initialQuery={q} />
      {orders.length === LIMIT && <p className="mt-3 text-xs text-muted">{locale === "es" ? `Se muestran los ${LIMIT} pedidos más recientes.` : `Showing the latest ${LIMIT} orders.`}</p>}
    </div>
  );
}
