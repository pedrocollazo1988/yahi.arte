"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Trash2 } from "lucide-react";
import DataTable, { type Columna, type Filtro } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/admin/ui";
import { deleteOrderAction } from "@/app/admin/gestion-actions";
import { statusLabel } from "@/lib/status-labels";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export type FilaPedido = {
  id: string;
  code: string;
  isDemo: boolean;
  customer: string;
  phone: string;
  email: string;
  type: string;
  channel: string;
  status: string;
  payment: string;
  deliveryDate: string | null;
  place: string;
  total: number;
  createdAt: string;
};

const TYPES: Record<string, { es: string; en: string }> = {
  SELF: { es: "Para mí", en: "For me" },
  GIFT: { es: "Regalo", en: "Gift" },
  ABROAD: { es: "Desde el exterior", en: "From abroad" }
};

export default function TablaPedidos({ rows, locale, statuses, payments, canDelete, initialQuery }: { rows: FilaPedido[]; locale: Locale; statuses: string[]; payments: string[]; canDelete: boolean; initialQuery?: string }) {
  const es = locale === "es";
  const fecha = (v: string | null, hora = false) => v
    ? new Intl.DateTimeFormat(es ? "es-CU" : "en", { day: "2-digit", month: "short", ...(hora ? { hour: "2-digit", minute: "2-digit" } : { year: "numeric" }), timeZone: "America/Havana" }).format(new Date(v))
    : "—";
  const tipo = (v: string) => TYPES[v]?.[locale] ?? v;

  const columns = useMemo<Columna<FilaPedido>[]>(() => [
    {
      key: "code", label: es ? "Pedido" : "Order", value: (r) => r.code,
      render: (r) => (
        <>
          <Link href={`/admin/pedidos/${r.id}`} className="font-semibold text-gold hover:underline dark:text-champagne">{r.code}</Link>
          {r.isDemo && <span className="ml-2 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">demo</span>}
          <p className="mt-0.5 text-[11px] text-muted dark:text-white/50">{fecha(r.createdAt, true)}</p>
        </>
      )
    },
    {
      key: "customer", label: es ? "Cliente" : "Customer", value: (r) => r.customer,
      render: (r) => (<><p className="font-medium">{r.customer}</p><p className="text-[11px] text-muted dark:text-white/50">{r.phone}</p></>)
    },
    { key: "phone", label: es ? "Teléfono" : "Phone", value: (r) => r.phone, hidden: true },
    { key: "email", label: es ? "Correo" : "Email", value: (r) => r.email, hidden: true },
    { key: "type", label: es ? "Tipo" : "Type", value: (r) => tipo(r.type), render: (r) => <span className="text-xs text-ink/70 dark:text-white/60">{tipo(r.type)}</span> },
    { key: "status", label: es ? "Estado" : "Status", value: (r) => statusLabel(r.status, locale), render: (r) => <StatusBadge status={r.status} locale={locale} /> },
    { key: "payment", label: es ? "Pago" : "Payment", value: (r) => statusLabel(r.payment, locale), render: (r) => <StatusBadge status={r.payment} locale={locale} /> },
    {
      key: "delivery", label: es ? "Entrega" : "Delivery", value: (r) => (r.deliveryDate ? new Date(r.deliveryDate) : null),
      exportValue: (r) => [fecha(r.deliveryDate), r.place].filter((x) => x && x !== "—").join(" · "),
      render: (r) => (<span className="text-xs text-ink/70 dark:text-white/60">{fecha(r.deliveryDate)}<br /><span className="text-muted dark:text-white/45">{r.place || "—"}</span></span>)
    },
    { key: "createdAt", label: es ? "Creado" : "Created", value: (r) => new Date(r.createdAt), hidden: true },
    { key: "total", label: "Total (USD)", value: (r) => r.total, numeric: true, render: (r) => <span className="font-semibold">{formatPrice(r.total)}</span> }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [locale]);

  const filters = useMemo<Filtro<FilaPedido>[]>(() => [
    { key: "status", label: es ? "Estado" : "Status", get: (r) => r.status, options: statuses.map((s) => ({ value: s, label: statusLabel(s, locale) })) },
    { key: "payment", label: es ? "Pago" : "Payment", get: (r) => r.payment, options: payments.map((s) => ({ value: s, label: statusLabel(s, locale) })) },
    { key: "type", label: es ? "Tipo" : "Type", get: (r) => r.type, options: Object.keys(TYPES).map((s) => ({ value: s, label: tipo(s) })) }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [locale, statuses, payments]);

  return (
    <DataTable
      rows={rows}
      columns={columns}
      filters={filters}
      rowKey={(r) => r.id}
      locale={locale}
      dateOf={(r) => r.createdAt}
      initialSort={{ key: "createdAt", dir: "desc" }}
      initialQuery={initialQuery}
      exportName={es ? "Pedidos" : "Orders"}
      caption={es ? "Pedidos" : "Orders"}
      actions={canDelete ? (r) => (
        <form action={deleteOrderAction} onSubmit={(e) => { if (!confirm(es ? `¿Eliminar el pedido ${r.code}? Si tiene pagos, se archiva como cancelado.` : `Delete order ${r.code}? If it has payments it is archived as cancelled.`)) e.preventDefault(); }}>
          <input type="hidden" name="id" value={r.id} />
          <button type="submit" className="inline-flex h-8 w-8 items-center justify-center rounded-full text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" aria-label={es ? `Eliminar ${r.code}` : `Delete ${r.code}`} title={es ? "Eliminar" : "Delete"}>
            <Trash2 className="h-4 w-4" />
          </button>
        </form>
      ) : undefined}
    />
  );
}
