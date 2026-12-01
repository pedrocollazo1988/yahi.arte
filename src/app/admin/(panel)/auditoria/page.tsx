import type { Prisma } from "@prisma/client";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/ui";
import { ListSearch, Pagination } from "@/components/admin/list-tools";

const PAGE_SIZE = 20;

export default async function AuditPage({ searchParams }: { searchParams: Promise<{ q?: string; module?: string; page?: string }> }) {
  await requirePermission("audit.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const module = params.module?.trim() || undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.AuditLogWhereInput = {
    ...(module ? { module } : {}),
    ...(q
      ? {
          OR: [
            { actorEmail: { contains: q, mode: "insensitive" } },
            { action: { contains: q, mode: "insensitive" } },
            { entityId: { contains: q, mode: "insensitive" } },
            { entity: { contains: q, mode: "insensitive" } }
          ]
        }
      : {})
  };

  const [logs, total, modules] = await Promise.all([
    prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.auditLog.count({ where }),
    prisma.auditLog.groupBy({ by: ["module"], _count: { _all: true }, orderBy: { _count: { module: "desc" } } })
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const date = (value: Date) => new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value);

  return (
    <div>
      <AdminPageHeader eyebrow={adminT(locale, "group.settings")} title={adminT(locale, "audit.title")} text={adminT(locale, "audit.subtitle")} />

      <ListSearch action="/admin/auditoria" q={q} placeholder={`${adminT(locale, "audit.actor")}, ${adminT(locale, "audit.action")}, ${adminT(locale, "audit.entity")}…`}>
        <select name="module" defaultValue={module ?? ""} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          <option value="">{adminT(locale, "audit.module")}: {adminT(locale, "common.all")}</option>
          {modules.map((row) => <option key={row.module} value={row.module}>{row.module} ({row._count._all})</option>)}
        </select>
      </ListSearch>

      {logs.length === 0 ? <EmptyState title={adminT(locale, "common.noResults")} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr>
                <th className="px-4 py-3">{adminT(locale, "common.date")}</th>
                <th className="px-4 py-3">{adminT(locale, "audit.actor")}</th>
                <th className="px-4 py-3">{adminT(locale, "audit.module")}</th>
                <th className="px-4 py-3">{adminT(locale, "audit.action")}</th>
                <th className="px-4 py-3">{adminT(locale, "audit.entity")}</th>
                <th className="px-4 py-3">{adminT(locale, "audit.ip")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{date(log.createdAt)}</td>
                  <td className="px-4 py-3 text-xs">{log.actorEmail}</td>
                  <td className="px-4 py-3 text-xs font-medium">{log.module}</td>
                  <td className="px-4 py-3 text-xs">{log.action}</td>
                  <td className="px-4 py-3 text-xs text-muted dark:text-white/55">{log.entity ?? "—"}{log.entityId ? ` · ${log.entityId.slice(0, 8)}` : ""}</td>
                  <td className="px-4 py-3 font-mono text-[10px] text-muted dark:text-white/50">{log.ip ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/auditoria" params={{ q, module }} />
        </>
      )}
    </div>
  );
}
