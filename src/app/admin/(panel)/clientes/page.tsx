import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, FormActions, Input, Select, Textarea } from "@/components/admin/forms";
import { deleteCustomerAction, saveCustomerAction } from "@/app/admin/gestion-actions";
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

      <AdminCard className="mb-5">
        <details>
          <summary className="cursor-pointer font-serif text-xl">{locale === "es" ? "Añadir cliente" : "Add customer"}</summary>
          <form action={saveCustomerAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label={adminT(locale, "customers.name")}><Input name="name" required /></Field>
            <Field label={adminT(locale, "customers.phone")}><Input name="phone" required placeholder="+53…" /></Field>
            <Field label={adminT(locale, "customers.email")}><Input name="email" type="email" /></Field>
            <Field label={adminT(locale, "orders.type")}><Select name="type" defaultValue="gifts"><option value="gifts">Regalos</option><option value="events">Eventos</option><option value="both">Ambos</option></Select></Field>
            <Field label={locale === "es" ? "Notas" : "Notes"} className="sm:col-span-2 lg:col-span-4"><Textarea name="notes" className="min-h-16" /></Field>
            <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-4"><Checkbox name="consentEmail" label={locale === "es" ? "Consiente email" : "Email consent"} /><Checkbox name="consentWhatsapp" label={locale === "es" ? "Consiente WhatsApp" : "WhatsApp consent"} /></div>
            <div className="sm:col-span-2 lg:col-span-4"><FormActions><button type="submit" className={buttonClass}>{locale === "es" ? "Guardar cliente" : "Save customer"}</button></FormActions></div>
          </form>
        </details>
      </AdminCard>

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
                <th className="px-4 py-3">{locale === "es" ? "Acciones" : "Actions"}</th>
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
                  <td className="px-4 py-3">
                    <details className="relative">
                      <summary className="cursor-pointer list-none text-[10px] font-semibold text-copper">{locale === "es" ? "Gestionar" : "Manage"}</summary>
                      <div className="mt-2 min-w-64 rounded-xl border border-ink/10 bg-white p-3 shadow-lg dark:border-white/10 dark:bg-night-raised">
                        <form action={saveCustomerAction} className="space-y-2">
                          <input type="hidden" name="id" value={customer.id} />
                          <Field label={adminT(locale, "customers.name")}><Input name="name" defaultValue={customer.name} required /></Field>
                          <Field label={adminT(locale, "customers.phone")}><Input name="phone" defaultValue={customer.phone} required /></Field>
                          <Field label={adminT(locale, "customers.email")}><Input name="email" type="email" defaultValue={customer.email ?? ""} /></Field>
                          <Field label={adminT(locale, "orders.type")}><Select name="type" defaultValue={customer.type}><option value="gifts">Regalos</option><option value="events">Eventos</option><option value="both">Ambos</option></Select></Field>
                          <Field label={locale === "es" ? "Notas" : "Notes"}><Textarea name="notes" defaultValue={customer.notes ?? ""} className="min-h-16" /></Field>
                          <Checkbox name="consentEmail" label={locale === "es" ? "Consiente email" : "Email consent"} defaultChecked={customer.consentEmail} />
                          <Checkbox name="consentWhatsapp" label={locale === "es" ? "Consiente WhatsApp" : "WhatsApp consent"} defaultChecked={customer.consentWhatsapp} />
                          <button type="submit" className={buttonGhostClass}>{adminT(locale, "common.save")}</button>
                        </form>
                        <form action={deleteCustomerAction} className="mt-2">
                          <input type="hidden" name="id" value={customer.id} />
                          <button type="submit" className="text-[10px] font-semibold text-red-600">{locale === "es" ? "Eliminar cliente" : "Delete customer"}</button>
                        </form>
                      </div>
                    </details>
                  </td>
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
