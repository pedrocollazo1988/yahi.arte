import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { adminT } from "@/lib/admin-i18n";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";

export default async function NewOrderPage() {
  await requirePermission("orders.create");
  const locale = await getAdminLocale();
  return (
    <div>
      <Link href="/admin/pedidos" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-candy dark:text-white/45">
        <ArrowLeft className="h-3.5 w-3.5" /> {adminT(locale, "orders.title")}
      </Link>
      <AdminPageHeader eyebrow={adminT(locale, "group.sales")} title={adminT(locale, "orders.new")} text={adminT(locale, "orders.subtitle")} />
      <AdminCard className="max-w-2xl">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-candy/10 text-candy"><Plus className="h-5 w-5" /></span>
          <div>
            <h2 className="font-serif text-xl">Alta manual de pedidos</h2>
            <p className="mt-2 text-sm leading-6 text-muted dark:text-white/50">
              El formulario completo de pedido manual (cliente, productos, zona, fecha y pago) entra en la fase 2.
              Mientras tanto, los pedidos de la web ya se pueden revisar y cambiar de estado desde el listado.
            </p>
            <Link href="/admin/pedidos" className="mt-4 inline-flex rounded-full bg-gradient-to-r from-candy to-grape px-4 py-2 text-xs font-semibold text-white">
              {adminT(locale, "common.back")}
            </Link>
          </div>
        </div>
      </AdminCard>
    </div>
  );
}
