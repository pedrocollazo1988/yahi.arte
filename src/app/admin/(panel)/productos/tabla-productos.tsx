"use client";
import Link from "next/link";
import { useMemo } from "react";
import { Gift, Pencil } from "lucide-react";
import DataTable, { type Columna, type Filtro } from "@/components/admin/data-table";
import { StatusBadge } from "@/components/admin/ui";
import { statusLabel } from "@/lib/status-labels";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export type FilaProducto = {
  id: string;
  name: string;
  slug: string;
  sku: string;
  isDemo: boolean;
  image: string | null;
  category: string;
  price: number;
  compareAt: number | null;
  stock: number;
  status: string;
  createdAt: string;
};

const LOW = 8;
const STATUSES = ["ACTIVE", "DRAFT", "SOLD_OUT", "ARCHIVED"];

export default function TablaProductos({ rows, locale, initialQuery }: { rows: FilaProducto[]; locale: Locale; initialQuery?: string }) {
  const es = locale === "es";
  const nivel = (r: FilaProducto) => (r.stock === 0 ? "out" : r.stock <= LOW ? "low" : "ok");
  const categorias = useMemo(() => [...new Set(rows.map((r) => r.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es")), [rows]);

  const columns = useMemo<Columna<FilaProducto>[]>(() => [
    {
      key: "name", label: es ? "Producto" : "Product", value: (r) => r.name,
      render: (r) => (
        <Link href={`/admin/productos/${r.id}`} className="group flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-xl bg-ivory dark:bg-white/10">
            {r.image
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={r.image} alt="" width={44} height={44} loading="lazy" className="h-full w-full object-cover" />
              : <Gift className="h-5 w-5 text-gold/70" aria-hidden />}
          </span>
          <span className="min-w-0">
            <span className="block truncate font-medium text-ink group-hover:text-gold dark:text-white dark:group-hover:text-champagne">{r.name}</span>
            <span className="block truncate text-[11px] text-muted dark:text-white/50">{r.isDemo ? "demo · " : ""}{r.slug}</span>
          </span>
        </Link>
      )
    },
    { key: "sku", label: "SKU", value: (r) => r.sku, className: "font-mono text-xs" },
    { key: "category", label: es ? "Categoría" : "Category", value: (r) => r.category, className: "text-xs text-ink/70 dark:text-white/60" },
    {
      key: "price", label: es ? "Precio (USD)" : "Price (USD)", value: (r) => r.price, numeric: true,
      render: (r) => (<><span className="font-semibold">{formatPrice(r.price)}</span>{r.compareAt ? <span className="ml-1.5 text-[11px] text-muted line-through">{formatPrice(r.compareAt)}</span> : null}</>)
    },
    {
      key: "stock", label: es ? "Existencias" : "Stock", value: (r) => r.stock, numeric: true, format: "0",
      render: (r) => <span className={nivel(r) === "out" ? "font-semibold text-red-600" : nivel(r) === "low" ? "font-semibold text-amber-700 dark:text-amber-300" : "font-semibold"}>{r.stock}</span>
    },
    { key: "status", label: es ? "Estado" : "Status", value: (r) => statusLabel(r.status, locale), render: (r) => <StatusBadge status={r.status} locale={locale} /> },
    { key: "createdAt", label: es ? "Alta" : "Added", value: (r) => new Date(r.createdAt), hidden: true }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [locale]);

  const filters = useMemo<Filtro<FilaProducto>[]>(() => [
    { key: "status", label: es ? "Estado" : "Status", get: (r) => r.status, options: STATUSES.map((s) => ({ value: s, label: statusLabel(s, locale) })) },
    { key: "category", label: es ? "Categoría" : "Category", get: (r) => r.category, options: categorias.map((c) => ({ value: c, label: c })) },
    { key: "stock", label: es ? "Existencias" : "Stock", get: nivel, options: [{ value: "low", label: es ? `Bajas (≤ ${LOW})` : `Low (≤ ${LOW})` }, { value: "out", label: es ? "Agotado" : "Out of stock" }, { value: "ok", label: es ? "Suficientes" : "In stock" }] }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  ], [locale, categorias]);

  return (
    <DataTable
      rows={rows}
      columns={columns}
      filters={filters}
      rowKey={(r) => r.id}
      locale={locale}
      initialSort={{ key: "createdAt", dir: "desc" }}
      initialQuery={initialQuery}
      exportName={es ? "Productos" : "Products"}
      caption={es ? "Productos" : "Products"}
      actions={(r) => (
        <Link href={`/admin/productos/${r.id}`} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/60 hover:bg-ink/5 dark:text-white/60 dark:hover:bg-white/10" aria-label={es ? `Editar ${r.name}` : `Edit ${r.name}`} title={es ? "Editar" : "Edit"}>
          <Pencil className="h-4 w-4" />
        </Link>
      )}
    />
  );
}
