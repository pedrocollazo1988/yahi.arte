"use client";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Download, FileSpreadsheet, FileText, Loader2, Search, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { ColumnaExport, HojaExport } from "@/lib/admin/exportar";
import { cn } from "@/lib/utils";

// Tabla del panel: buscador sin acentos, filtros, rango de fechas, orden por
// columna, paginación y exportación a Excel o PDF de lo que queda filtrado.
// Trabaja en el navegador sobre las filas que manda la página, que para el
// volumen de la tienda (cientos o pocos miles) es lo más rápido.

export type Columna<T> = {
  key: string;
  label: string;
  /** Valor para ordenar, buscar y exportar. */
  value: (r: T) => string | number | boolean | Date | null | undefined;
  /** Cómo se pinta (por defecto, el valor como texto). */
  render?: (r: T) => ReactNode;
  /** Texto exportado si difiere del valor. */
  exportValue?: (r: T) => string | number | null;
  align?: "left" | "right" | "center";
  numeric?: boolean;
  /** Formato Excel: "0" para enteros, "#,##0.00" por defecto. */
  format?: string;
  sortable?: boolean;
  searchable?: boolean;
  exportable?: boolean;
  className?: string;
  /** No se pinta, pero se busca y se exporta. */
  hidden?: boolean;
};

export type Filtro<T> = { key: string; label: string; get: (r: T) => string; options: { value: string; label: string }[] };

type Props<T> = {
  rows: T[];
  columns: Columna<T>[];
  rowKey: (r: T) => string | number;
  locale: Locale;
  filters?: Filtro<T>[];
  dateOf?: (r: T) => Date | string | null;
  initialSort?: { key: string; dir: "asc" | "desc" };
  initialQuery?: string;
  pageSize?: number;
  exportName: string;
  actions?: (r: T) => ReactNode;
  toolbar?: ReactNode;
  emptyTitle?: string;
  rowClassName?: (r: T) => string;
  caption?: string;
};

const SIZES = [10, 25, 50, 100];

const TEXT = {
  es: {
    search: "Buscar…", searchLabel: "Buscar en la tabla", all: "Todos", from: "Desde", to: "Hasta", clear: "Limpiar",
    export: "Exportar", exporting: "Exportando…", excel: "Excel (.xlsx)", pdf: "PDF", noRows: "No hay resultados",
    noRowsHint: "Prueba con otra búsqueda o quita algún filtro.", rows: "Filas", first: "Primera", prev: "Anterior",
    next: "Siguiente", last: "Última", generated: "Generado el"
  },
  en: {
    search: "Search…", searchLabel: "Search the table", all: "All", from: "From", to: "To", clear: "Clear",
    export: "Export", exporting: "Exporting…", excel: "Excel (.xlsx)", pdf: "PDF", noRows: "No results",
    noRowsHint: "Try another search or remove a filter.", rows: "Rows", first: "First", prev: "Previous",
    next: "Next", last: "Last", generated: "Generated on"
  }
} as const;

export const normalizar = (texto: string) => texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

function comoTexto(v: unknown): string {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "boolean") return v ? "1" : "0";
  return String(v);
}

function comparar(a: unknown, b: unknown): number {
  if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();
  if (typeof a === "number" && typeof b === "number") return a - b;
  if (typeof a === "boolean" && typeof b === "boolean") return Number(a) - Number(b);
  return String(a).localeCompare(String(b), "es", { numeric: true, sensitivity: "base" });
}

function Flecha({ activa, arriba }: { activa: boolean; arriba: boolean }) {
  return (
    <svg viewBox="0 0 12 12" width="1em" height="1em" aria-hidden="true" className={cn("flex-none", activa ? "text-gold dark:text-champagne" : "text-ink/25 dark:text-white/25")}>
      <path d={arriba ? "M2.5 7.5 6 4l3.5 3.5" : "M2.5 4.5 6 8l3.5-3.5"} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function hojaDe<T>(nombre: string, columnas: Columna<T>[], filas: T[]): HojaExport {
  const cols = columnas.filter((c) => c.exportable !== false);
  return {
    nombre,
    columnas: cols.map<ColumnaExport>((c) => ({ titulo: c.label, numero: c.numeric, formato: c.format })),
    filas: filas.map((r) =>
      cols.map((c) => {
        if (c.exportValue) return c.exportValue(r);
        const v = c.value(r);
        if (v instanceof Date) return v.toISOString().slice(0, 16).replace("T", " ");
        if (typeof v === "boolean") return v ? "x" : "";
        return v ?? null;
      })
    )
  };
}

const input = "h-9 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs text-ink outline-none focus:border-gold/60 dark:border-white/10 dark:bg-white/5 dark:text-white";
const quiet = "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-ink/70 transition hover:bg-ink/5 disabled:opacity-40 dark:text-white/70 dark:hover:bg-white/10";

export default function DataTable<T>({
  rows, columns, rowKey, locale, filters = [], dateOf, initialSort, initialQuery = "", pageSize = 25, exportName, actions, toolbar, emptyTitle, rowClassName, caption
}: Props<T>) {
  const t = TEXT[locale];
  const [q, setQ] = useState(initialQuery);
  const qDiferida = useDeferredValue(q);
  const [valores, setValores] = useState<Record<string, string>>({});
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");
  const [orden, setOrden] = useState(initialSort ?? null);
  const [tam, setTam] = useState(pageSize);
  const [pagina, setPagina] = useState(1);
  const [menu, setMenu] = useState(false);
  const [exportando, setExportando] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const cerrar = (e: MouseEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("mousedown", cerrar);
    return () => document.removeEventListener("mousedown", cerrar);
  }, [menu]);

  const indice = useMemo(
    () => rows.map((r) => normalizar(columns.filter((c) => c.searchable !== false).map((c) => comoTexto(c.value(r))).join(" "))),
    [rows, columns]
  );

  const filtradas = useMemo(() => {
    const palabras = normalizar(qDiferida).split(/\s+/).filter(Boolean);
    const d = desde ? new Date(`${desde}T00:00:00`) : null;
    const h = hasta ? new Date(`${hasta}T23:59:59.999`) : null;
    const res: T[] = [];
    rows.forEach((r, i) => {
      if (palabras.length && !palabras.every((p) => indice[i].includes(p))) return;
      for (const f of filters) {
        const v = valores[f.key];
        if (v && f.get(r) !== v) return;
      }
      if (dateOf && (d || h)) {
        const raw = dateOf(r);
        const f = raw ? new Date(raw) : null;
        if (!f) return;
        if (d && f < d) return;
        if (h && f > h) return;
      }
      res.push(r);
    });
    if (orden) {
      const col = columns.find((c) => c.key === orden.key);
      if (col) {
        const s = orden.dir === "asc" ? 1 : -1;
        const conValor = res.map((r) => ({ r, v: col.value(r) }));
        conValor.sort((a, b) => {
          if (a.v == null && b.v != null) return 1;
          if (b.v == null && a.v != null) return -1;
          if (a.v == null && b.v == null) return 0;
          return s * comparar(a.v, b.v);
        });
        return conValor.map((x) => x.r);
      }
    }
    return res;
  }, [rows, indice, qDiferida, valores, desde, hasta, orden, columns, filters, dateOf]);

  const paginas = Math.max(1, Math.ceil(filtradas.length / tam));
  useEffect(() => { setPagina(1); }, [qDiferida, valores, desde, hasta, tam]);
  const actual = Math.min(pagina, paginas);
  const visibles = filtradas.slice((actual - 1) * tam, actual * tam);
  const hayFiltros = Boolean(q || desde || hasta || Object.values(valores).some(Boolean));

  const alOrdenar = (key: string) =>
    setOrden((o) => (o?.key === key ? { key, dir: o.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));

  async function exportar(tipo: "xlsx" | "pdf") {
    setMenu(false);
    setExportando(true);
    try {
      const m = await import("@/lib/admin/exportar");
      const hoja = hojaDe(exportName, columns, filtradas);
      if (tipo === "xlsx") await m.exportarExcel(exportName, [hoja]);
      else {
        const fecha = new Date().toLocaleString(locale === "en" ? "en-US" : "es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Havana" });
        const resumen = [hayFiltros ? `${filtradas.length} / ${rows.length}` : `${rows.length}`, `${t.generated} ${fecha}`].join(" · ");
        await m.exportarPdf(exportName, resumen, [{ tipo: "tabla", hoja }]);
      }
    } finally {
      setExportando(false);
    }
  }

  const enVista = useMemo(() => columns.filter((c) => !c.hidden), [columns]);
  const alinear = (c: Columna<T>) => c.align ?? (c.numeric ? "right" : "left");

  return (
    <div className="overflow-hidden rounded-2xl border border-ink/8 bg-white shadow-sm dark:border-white/10 dark:bg-night-raised">
      <div className="flex flex-wrap items-end gap-2 border-b border-ink/5 p-3 dark:border-white/10">
        <div className="relative min-w-[12rem] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} aria-label={t.searchLabel} className={cn(input, "w-full pl-8")} />
        </div>
        {filters.map((f) => (
          <label key={f.key} className="flex flex-col gap-0.5">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-muted dark:text-white/50">{f.label}</span>
            <select className={cn(input, "min-w-[8rem] max-w-[13rem]")} value={valores[f.key] ?? ""} onChange={(e) => setValores((v) => ({ ...v, [f.key]: e.target.value }))}>
              <option value="">{t.all}</option>
              {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
        ))}
        {dateOf && (
          <>
            <label className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted dark:text-white/50">{t.from}</span>
              <input type="date" className={input} value={desde} onChange={(e) => setDesde(e.target.value)} />
            </label>
            <label className="flex flex-col gap-0.5">
              <span className="text-[10px] font-semibold uppercase tracking-wide text-muted dark:text-white/50">{t.to}</span>
              <input type="date" className={input} value={hasta} onChange={(e) => setHasta(e.target.value)} />
            </label>
          </>
        )}
        {hayFiltros && (
          <button type="button" className={quiet} onClick={() => { setQ(""); setValores({}); setDesde(""); setHasta(""); }}>
            <X className="h-3.5 w-3.5" aria-hidden /> {t.clear}
          </button>
        )}
        <div className="ml-auto flex items-center gap-2">
          {toolbar}
          <div className="relative" ref={menuRef}>
            <button type="button" className="inline-flex h-9 items-center gap-2 rounded-full border border-ink/10 bg-white px-3 text-xs font-semibold disabled:opacity-40 dark:border-white/10 dark:bg-white/5" onClick={() => setMenu((v) => !v)} disabled={exportando || !filtradas.length} aria-haspopup="menu" aria-expanded={menu}>
              {exportando ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Download className="h-3.5 w-3.5" aria-hidden />} {exportando ? t.exporting : t.export}
            </button>
            {menu && (
              <div role="menu" className="absolute right-0 z-20 mt-1 w-44 overflow-hidden rounded-xl border border-ink/10 bg-white py-1 shadow-lg dark:border-white/10 dark:bg-night-raised">
                <button role="menuitem" type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-ivory dark:hover:bg-white/5" onClick={() => exportar("xlsx")}>
                  <FileSpreadsheet className="h-4 w-4 text-gold" aria-hidden /> {t.excel}
                </button>
                <button role="menuitem" type="button" className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-ivory dark:hover:bg-white/5" onClick={() => exportar("pdf")}>
                  <FileText className="h-4 w-4 text-gold" aria-hidden /> {t.pdf}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {!visibles.length ? (
        <div className="p-10 text-center">
          <Search className="mx-auto h-7 w-7 text-ink/25 dark:text-white/25" aria-hidden />
          <p className="mt-3 font-serif text-xl text-ink dark:text-white">{emptyTitle ?? t.noRows}</p>
          <p className="mt-1 text-sm text-muted dark:text-white/55">{t.noRowsHint}</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            {caption && <caption className="sr-only">{caption}</caption>}
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr>
                {enVista.map((c) => {
                  const activa = orden?.key === c.key;
                  const al = alinear(c);
                  return (
                    <th key={c.key} aria-sort={activa ? (orden!.dir === "asc" ? "ascending" : "descending") : undefined} className={cn("whitespace-nowrap px-4 py-3 font-semibold", al === "right" && "text-right", al === "center" && "text-center")}>
                      {c.sortable === false ? c.label : (
                        <button type="button" onClick={() => alOrdenar(c.key)} className={cn("inline-flex items-center gap-1 uppercase tracking-wide hover:text-ink dark:hover:text-white", al === "right" && "flex-row-reverse")}>
                          {c.label}
                          <Flecha activa={activa} arriba={!activa || orden!.dir === "asc"} />
                        </button>
                      )}
                    </th>
                  );
                })}
                {actions && <th className="px-4 py-3 text-right"><span className="sr-only">—</span></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {visibles.map((r) => (
                <tr key={rowKey(r)} className={cn("hover:bg-ivory/60 dark:hover:bg-white/5", rowClassName?.(r))}>
                  {enVista.map((c) => {
                    const al = alinear(c);
                    return (
                      <td key={c.key} className={cn("px-4 py-3 align-middle", al === "right" && "text-right tabular-nums", al === "center" && "text-center", c.className)}>
                        {c.render ? c.render(r) : comoCelda(c.value(r))}
                      </td>
                    );
                  })}
                  {actions && <td className="whitespace-nowrap px-4 py-3 text-right align-middle">{actions(r)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-ink/5 px-3 py-2.5 text-xs text-muted dark:border-white/10 dark:text-white/55">
        <span role="status" aria-live="polite">
          {filtradas.length
            ? locale === "es"
              ? `${(actual - 1) * tam + 1}–${Math.min(actual * tam, filtradas.length)} de ${filtradas.length}`
              : `${(actual - 1) * tam + 1}–${Math.min(actual * tam, filtradas.length)} of ${filtradas.length}`
            : "0"}
          {filtradas.length !== rows.length && (locale === "es" ? ` (filtrado de ${rows.length})` : ` (filtered from ${rows.length})`)}
        </span>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5">
            {t.rows}
            <select className={cn(input, "h-8 w-auto py-0")} value={tam} onChange={(e) => setTam(Number(e.target.value))}>
              {SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          <nav className="flex items-center gap-0.5" aria-label={`${actual} / ${paginas}`}>
            <button type="button" className={quiet} onClick={() => setPagina(1)} disabled={actual === 1} aria-label={t.first}>«</button>
            <button type="button" className={quiet} onClick={() => setPagina(actual - 1)} disabled={actual === 1} aria-label={t.prev}><ChevronLeft className="h-3.5 w-3.5" /></button>
            <span className="px-1 tabular-nums">{actual} / {paginas}</span>
            <button type="button" className={quiet} onClick={() => setPagina(actual + 1)} disabled={actual === paginas} aria-label={t.next}><ChevronRight className="h-3.5 w-3.5" /></button>
            <button type="button" className={quiet} onClick={() => setPagina(paginas)} disabled={actual === paginas} aria-label={t.last}>»</button>
          </nav>
        </div>
      </div>
    </div>
  );
}

function comoCelda(v: unknown): ReactNode {
  if (v == null || v === "") return <span className="text-ink/30 dark:text-white/30">—</span>;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "boolean") return v ? "✓" : "—";
  if (typeof v === "number") return Number.isInteger(v) ? v : v.toFixed(2);
  return String(v);
}
