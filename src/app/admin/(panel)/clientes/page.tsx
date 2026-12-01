import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/ui";
import { ListSearch, Pagination } from "@/components/admin/list-tools";

const PAGE_SIZE = 12;

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string; page?: string }> }) {
  await requirePermission("customers.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const type = ["gifts", "events", "both"].includes(params.type ?? "") ? params.type : undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.CustomerWhereInput = {
    deletedAt: null,
    ...(type ? { type } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
            { email: { contains: q, mode: "insensitive" } }
          ]
        }
      : {})
  };

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      include: { _count: { select: { orders: true, eventRequests: true } }, addresses: { where: { isDefault: true }, include: { municipality: true } } },
      orderBy: [{ lastOrderAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE
    }),
    prisma.customer.count({ where })
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const date = (value: Date | null) => value ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { day: "2-digit", month: "short", year: "numeric" }).format(value) : "—";

  return (
    <div>
      <AdminPageHeader eyebrow={adminT(locale, "group.customers")} title={adminT(locale, "customers.title")} text={adminT(locale, "customers.subtitle")} />

      <ListSearch action="/admin/clientes" q={q} placeholder={`${adminT(locale, "customers.name")}, ${adminT(locale, "customers.phone")}, ${adminT(locale, "customers.email")}…`}>
        <select name="type" defaultValue={type ?? ""} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          <option value="">{adminT(locale, "orders.type")}: {adminT(locale, "common.all")}</option>
          <option value="gifts">Regalos</option>
          <option value="events">Eventos</option>
          <option value="both">Ambos</option>
        </select>
      </ListSearch>

      {customers.length === 0 ? <EmptyState title={adminT(locale, "common.noResults")} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr>
                <th className="px-4 py-3">{adminT(locale, "customers.name")}</th>
                <th className="px-4 py-3">{adminT(locale, "customers.phone")}</th>
                <th className="px-4 py-3">{adminT(locale, "customers.orders")}</th>
                <th className="px-4 py-3">{adminT(locale, "customers.spent")}</th>
                <th className="px-4 py-3">{adminT(locale, "customers.lastOrder")}</th>
                <th className="px-4 py-3">{adminT(locale, "orders.type")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {customers.map((customer) => (
                <tr key={customer.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3">
                    <p className="font-medium">{customer.name} {customer.isDemo && <span className="ml-1 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">demo</span>}</p>
                    <p className="text-[11px] text-muted dark:text-white/55">{customer.email ?? "—"}</p>
                  </td>
                  <td className="px-4 py-3"><Link href={`/admin/pedidos?q=${encodeURIComponent(customer.phone)}`} className="text-copper hover:underline">{customer.phone}</Link></td>
                  <td className="px-4 py-3 text-xs">{customer._count.orders} · {customer._count.eventRequests} eventos</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(Number(customer.totalSpentUsd))}</td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{date(customer.lastOrderAt)}</td>
                  <td className="px-4 py-3 text-xs capitalize">{customer.type}</td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/clientes" params={{ q, type }} />
        </>
      )}
    </div>
  );
}
