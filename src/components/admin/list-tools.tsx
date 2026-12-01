import Link from "next/link";
import { Search } from "lucide-react";
import type { ReactNode } from "react";

export function ListSearch({
  action,
  q,
  placeholder,
  children
}: {
  action: string;
  q?: string;
  placeholder: string;
  children?: ReactNode;
}) {
  return (
    <form action={action} method="get" className="mb-4 flex flex-col gap-2 rounded-2xl border border-ink/8 bg-white p-3 dark:border-white/10 dark:bg-[#171717] sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-white/35" />
        <input name="q" defaultValue={q} placeholder={placeholder} className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 pl-9 pr-3 text-sm outline-none ring-candy/20 focus:ring-4 dark:border-white/10 dark:bg-white/5" />
      </div>
      {children}
      <button type="submit" className="h-10 rounded-full bg-gradient-to-r from-candy to-grape px-4 text-xs font-semibold text-white">Buscar</button>
    </form>
  );
}

export function Pagination({
  page,
  pages,
  basePath,
  params
}: {
  page: number;
  pages: number;
  basePath: string;
  params: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;
  const href = (target: number) => {
    const search = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value && key !== "page") search.set(key, value);
    });
    search.set("page", String(target));
    return `${basePath}?${search.toString()}`;
  };
  return (
    <div className="mt-4 flex items-center justify-between text-xs">
      <span className="text-muted dark:text-white/40">Página {page} de {pages}</span>
      <div className="flex gap-2">
        {page > 1 && <Link href={href(page - 1)} className="rounded-full border border-ink/10 px-3 py-1.5 font-semibold hover:border-candy/40 dark:border-white/10">Anterior</Link>}
        {page < pages && <Link href={href(page + 1)} className="rounded-full border border-ink/10 px-3 py-1.5 font-semibold hover:border-candy/40 dark:border-white/10">Siguiente</Link>}
      </div>
    </div>
  );
}
