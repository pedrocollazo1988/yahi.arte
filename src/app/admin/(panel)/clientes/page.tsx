import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";
import { buttonClass, Checkbox, Field, FormActions, Input, Select, Textarea } from "@/components/admin/forms";
import { saveCustomerAction } from "@/app/admin/gestion-actions";
import TablaClientes, { type FilaCliente } from "./tabla-clientes";

export default async function CustomersPage() {
  const auth = await requirePermission("customers.view");
  const locale = await getAdminLocale();

  const customers = await prisma.customer.findMany({
    where: { deletedAt: null },
    include: { _count: { select: { orders: true, eventRequests: true } }, addresses: { where: { isDefault: true }, include: { municipality: true }, take: 1 } },
    orderBy: [{ lastOrderAt: "desc" }, { createdAt: "desc" }],
    take: 5000
  });
  const rows: FilaCliente[] = customers.map((c) => ({
    id: c.id,
    name: c.name,
    phone: c.phone,
    email: c.email ?? "",
    isDemo: c.isDemo,
    type: c.type,
    orders: c._count.orders,
    events: c._count.eventRequests,
    spent: Number(c.totalSpentUsd),
    lastOrderAt: c.lastOrderAt?.toISOString() ?? null,
    createdAt: c.createdAt.toISOString(),
    place: c.addresses[0]?.municipality?.name ?? "",
    notes: c.notes ?? "",
    consentEmail: c.consentEmail,
    consentWhatsapp: c.consentWhatsapp
  }));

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

      <TablaClientes rows={rows} locale={locale} canEdit={hasPermission(auth, "customers.edit")} />
    </div>
  );
}
