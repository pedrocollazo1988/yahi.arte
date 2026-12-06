import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Download, Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { AdminPageHeader, AdminTable, EmptyState, StatusBadge } from "@/components/admin/ui";
import { ListSearch, Pagination } from "@/components/admin/list-tools";
import { deleteOrderAction } from "@/app/admin/gestion-actions";
import { statusLabel } from "@/lib/status-labels";

const PAGE_SIZE = 12;
const statuses = ["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW", "PAID", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];
const payments = ["PENDING", "REVIEW", "PAID", "FAILED", "REFUNDED", "PARTIAL"];

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; payment?: string; page?: string }> }) {
  await requirePermission("orders.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = statuses.includes(params.status ?? "") ? params.status : undefined;
  const payment = payments.includes(params.payment ?? "") ? params.payment : undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.OrderWhereInput = {
    ...(status ? { status: status as Prisma.EnumOrderStatusFilter["equals"] } : {}),
    ...(payment ? { paymentStatus: payment as Prisma.EnumPaymentStatusFilter["equals"] } : {}),
    ...(q
      ? {
          OR: [
            { code: { contains: q, mode: "insensitive" } },
            { buyerName: { contains: q, mode: "insensitive" } },
            { buyerPhone: { contains: q } },
            { customer: { is: { name: { contains: q, mode: "insensitive" } } } },
            { customer: { is: { phone: { contains: q } } } }
          ]
        }
      : {})
  };

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { customer: true, municipality: true, slot: true },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE
    }),
    prisma.order.count({ where })
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const date = (value: Date | null) => value ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { day: "2-digit", month: "short" }).format(value) : "—";

  return (
    <div>
      <AdminPageHeader
        eyebrow={adminT(locale, "group.sales")}
        title={adminT(locale, "orders.title")}
        text={adminT(locale, "orders.subtitle")}
        actions={
          <>
            <Link href={`/admin/pedidos/export?${new URLSearchParams({ ...(q ? { q } : {}), ...(status ? { status } : {}), ...(payment ? { payment } : {}) }).toString()}`} className="inline-flex h-9 items-center gap-2 rounded-full border border-ink/10 bg-white px-3 text-xs font-semibold dark:border-white/10 dark:bg-white/5">
              <Download className="h-3.5 w-3.5" /> {adminT(locale, "common.export")}
            </Link>
            <Link href="/admin/pedidos/nuevo" className="inline-flex h-9 items-center gap-2 rounded-full bg-copper-solid px-4 text-xs font-semibold text-white">
              <Plus className="h-3.5 w-3.5" /> {adminT(locale, "orders.new")}
            </Link>
          </>
        }
      />

      <ListSearch action="/admin/pedidos" q={q} placeholder={`${adminT(locale, "orders.code")}, ${adminT(locale, "orders.customer")}, ${adminT(locale, "customers.phone")}…`}>
        <select name="status" defaultValue={status ?? ""} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          <option value="">{adminT(locale, "common.status")}: {adminT(locale, "common.all")}</option>
          {statuses.map((value) => <option key={value} value={value}>{statusLabel(value, locale)}</option>)}
        </select>
        <select name="payment" defaultValue={payment ?? ""} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          <option value="">{adminT(locale, "orders.payment")}: {adminT(locale, "common.all")}</option>
          {payments.map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
      </ListSearch>

      {orders.length === 0 ? (
        <EmptyState title={adminT(locale, "common.noResults")} text={adminT(locale, "orders.subtitle")} />
      ) : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr>
                <th className="px-4 py-3">{adminT(locale, "orders.code")}</th>
                <th className="px-4 py-3">{adminT(locale, "orders.customer")}</th>
                <th className="px-4 py-3">{adminT(locale, "orders.type")}</th>
                <th className="px-4 py-3">{adminT(locale, "common.status")}</th>
                <th className="px-4 py-3">{adminT(locale, "orders.payment")}</th>
                <th className="px-4 py-3">{adminT(locale, "orders.delivery")}</th>
                <th className="px-4 py-3 text-right">{adminT(locale, "common.total")}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3">
                    <Link href={`/admin/pedidos/${order.id}`} className="font-semibold text-copper hover:underline">{order.code}</Link>
                    {order.isDemo && <span className="ml-2 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">demo</span>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{order.customer?.name ?? order.buyerName}</p>
                    <p className="text-[11px] text-muted dark:text-white/55">{order.buyerPhone}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{order.orderType} · {order.channel}</td>
                  <td className="px-4 py-3"><StatusBadge status={order.status} locale={locale} /></td>
                  <td className="px-4 py-3"><StatusBadge status={order.paymentStatus} locale={locale} /></td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{date(order.deliveryDate)}<br /><span className="text-muted dark:text-white/50">{order.municipality?.name ?? "—"}</span></td>
                  <td className="px-4 py-3 text-right font-semibold">{formatPrice(Number(order.totalUsd))}</td>
                  <td className="px-4 py-3"><form action={deleteOrderAction}><input type="hidden" name="id" value={order.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{locale === "es" ? "Eliminar" : "Delete"}</button></form></td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/pedidos" params={{ q, status, payment }} />
        </>
      )}
    </div>
  );
}
