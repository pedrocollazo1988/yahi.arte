"use client";
import Link from "next/link";
import { useMemo } from "react";
import DataTable, { type Columna, type Filtro } from "@/components/admin/data-table";
import { buttonGhostClass, Checkbox, Field, Input, Select, Textarea } from "@/components/admin/forms";
import { deleteCustomerAction, saveCustomerAction } from "@/app/admin/gestion-actions";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export type FilaCliente = {
  id: string;
  name: string;
  phone: string;
  email: string;
  isDemo: boolean;
  type: string;
  orders: number;
  events: number;
  spent: number;
  lastOrderAt: string | null;
  createdAt: string;
  place: string;
  notes: string;
  consentEmail: boolean;
  consentWhatsapp: boolean;
};

const TYPES: Record<string, { es: string; en: string }> = {
  gifts: { es: "Regalos", en: "Gifts" },
  events: { es: "Eventos", en: "Events" },
  both: { es: "Ambos", en: "Both" }
};

export default function TablaClientes({ rows, locale, canEdit }: { rows: FilaCliente[]; locale: Locale; canEdit: boolean }) {
  const es = locale === "es";
  const tipo = (v: string) => TYPES[v]?.[locale] ?? v;
  const fecha = (v: string | null) => v ? new Intl.DateTimeFormat(es ? "es-CU" : "en", { day: "2-digit", month: "short", year: "numeric", timeZone: "America/Havana" }).format(new Date(v)) : "—";

  const columns = useMemo<Columna<FilaCliente>[]>(() => [
    {
      key: "name", label: es ? "Cliente" : "Customer", value: (r) => r.name,
      render: (r) => (
        <>
          <p className="font-medium">{r.name}{r.isDemo && <span className="ml-1.5 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">demo</span>}</p>
          <p className="text-[11px] text-muted dark:text-white/50">{r.email || "—"}</p>
        </>
      )
    },
    { key: "email", label: es ? "Correo" : "Email", value: (r) => r.email, hidden: true },
    { key: "phone", label: es ? "Teléfono" : "Phone", value: (r) => r.phone, render: (r) => <Link href={`/admin/pedidos?q=${encodeURIComponent(r.phone)}`} className="text-gold hover:underline dark:text-champagne">{r.phone}</Link> },
    { key: "place", label: es ? "Municipio" : "Municipality", value: (r) => r.place, className: "text-xs text-ink/70 dark:text-white/60" },
    { key: "orders", label: es ? "Pedidos" : "Orders", value: (r) => r.orders, numeric: true, format: "0" },
    { key: "events", label: es ? "Eventos" : "Events", value: (r) => r.events, numeric: true, format: "0" },
    { key: "spent", label: es ? "Gastado (USD)" : "Spent (USD)", value: (r) => r.spent, numeric: true, render: (r) => <span className="font-semibold">{formatPrice(r.spent)}</span> },
    { key: "lastOrderAt", label: es ? "Último pedido" : "Last order", value: (r) => (r.lastOrderAt ? new Date(r.lastOrderAt) : null), exportValue: (r) => fecha(r.lastOrderAt), render: (r) => <span className="text-xs text-ink/70 dark:text-white/60">{fecha(r.lastOrderAt)}</span> },
    { key: "type", label: es ? "Tipo" : "Type", value: (r) => tipo(r.type), className: "text-xs" },
    { key: "consent", label: es ? "Acepta WhatsApp" : "WhatsApp opt-in", value: (r) => r.consentWhatsapp, hidden: true, exportValue: (r) => (r.consentWhatsapp ? (es ? "Sí" : "Yes") : "No") },
    { key: "createdAt", label: es ? "Alta" : "Created", value: (r) => new Date(r.createdAt), hidden: true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [locale]);

  const filters = useMemo<Filtro<FilaCliente>[]>(() => [
    { key: "type", label: es ? "Tipo" : "Type", get: (r) => r.type, options: Object.keys(TYPES).map((v) => ({ value: v, label: tipo(v) })) },
    { key: "buyer", label: es ? "Compras" : "Purchases", get: (r) => (r.orders > 0 ? "yes" : "no"), options: [{ value: "yes", label: es ? "Con pedidos" : "With orders" }, { value: "no", label: es ? "Sin pedidos" : "No orders" }] }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [locale]);

  return (
    <DataTable
      rows={rows}
      columns={columns}
      filters={filters}
      rowKey={(r) => r.id}
      locale={locale}
      dateOf={(r) => r.lastOrderAt ?? r.createdAt}
      initialSort={{ key: "lastOrderAt", dir: "desc" }}
      exportName={es ? "Clientes" : "Customers"}
      caption={es ? "Clientes" : "Customers"}
      actions={canEdit ? (r) => (
        <details className="relative text-left">
          <summary className="cursor-pointer list-none rounded-full px-3 py-1.5 text-[11px] font-semibold text-gold hover:bg-ink/5 dark:text-champagne dark:hover:bg-white/10">{es ? "Gestionar" : "Manage"}</summary>
          <div className="absolute right-0 z-20 mt-2 w-72 rounded-xl border border-ink/10 bg-white p-3 shadow-lg dark:border-white/10 dark:bg-night-raised">
            <form action={saveCustomerAction} className="space-y-2">
              <input type="hidden" name="id" value={r.id} />
              <Field label={es ? "Nombre" : "Name"}><Input name="name" defaultValue={r.name} required /></Field>
              <Field label={es ? "Teléfono" : "Phone"}><Input name="phone" defaultValue={r.phone} required /></Field>
              <Field label={es ? "Correo" : "Email"}><Input name="email" type="email" defaultValue={r.email} /></Field>
              <Field label={es ? "Tipo" : "Type"}><Select name="type" defaultValue={r.type}>{Object.keys(TYPES).map((v) => <option key={v} value={v}>{tipo(v)}</option>)}</Select></Field>
              <Field label={es ? "Notas" : "Notes"}><Textarea name="notes" defaultValue={r.notes} className="min-h-16" /></Field>
              <Checkbox name="consentEmail" label={es ? "Acepta correos" : "Email consent"} defaultChecked={r.consentEmail} />
              <Checkbox name="consentWhatsapp" label={es ? "Acepta WhatsApp" : "WhatsApp consent"} defaultChecked={r.consentWhatsapp} />
              <button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button>
            </form>
            <form action={deleteCustomerAction} className="mt-2 border-t border-ink/5 pt-2 dark:border-white/10" onSubmit={(e) => { if (!confirm(es ? `¿Eliminar a ${r.name}?` : `Delete ${r.name}?`)) e.preventDefault(); }}>
              <input type="hidden" name="id" value={r.id} />
              <button type="submit" className="text-[11px] font-semibold text-red-600">{es ? "Eliminar cliente" : "Delete customer"}</button>
            </form>
          </div>
        </details>
      ) : undefined}
    />
  );
}
