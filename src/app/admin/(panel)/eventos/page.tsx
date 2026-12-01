import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { AdminPageHeader, AdminTable, EmptyState, StatusBadge } from "@/components/admin/ui";
import { ListSearch, Pagination } from "@/components/admin/list-tools";

const PAGE_SIZE = 12;
const statuses = ["NEW", "CONTACTED", "QUOTE_SENT", "DEPOSIT_RECEIVED", "CONFIRMED", "COMPLETED", "LOST"];

export default async function EventsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  await requirePermission("events.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = statuses.includes(params.status ?? "") ? params.status : undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.EventRequestWhereInput = {
    ...(status ? { status: status as never } : {}),
    ...(q
      ? {
          OR: [
            { code: { contains: q, mode: "insensitive" } },
            { contactName: { contains: q, mode: "insensitive" } },
            { phone: { contains: q } },
            { place: { contains: q, mode: "insensitive" } }
          ]
        }
      : {})
  };

  const [requests, total] = await Promise.all([
    prisma.eventRequest.findMany({ where, include: { municipality: true, customer: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.eventRequest.count({ where })
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const date = (value: Date) => new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { day: "2-digit", month: "short", year: "numeric" }).format(value);

  return (
    <div>
      <AdminPageHeader
        eyebrow={adminT(locale, "group.events")}
        title={adminT(locale, "events.title")}
        text={adminT(locale, "events.subtitle")}
        actions={<Link href="/admin/eventos" className="inline-flex h-9 items-center gap-2 rounded-full bg-gradient-to-r from-candy to-grape px-4 text-xs font-semibold text-white"><Plus className="h-3.5 w-3.5" /> {adminT(locale, "events.new")}</Link>}
      />

      <ListSearch action="/admin/eventos" q={q} placeholder={`${adminT(locale, "events.contact")}, ${adminT(locale, "events.place")}…`}>
        <select name="status" defaultValue={status ?? ""} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          <option value="">{adminT(locale, "common.status")}: {adminT(locale, "common.all")}</option>
          {statuses.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}
        </select>
      </ListSearch>

      {requests.length === 0 ? <EmptyState title={adminT(locale, "common.noResults")} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/40">
              <tr>
                <th className="px-4 py-3">{adminT(locale, "events.request")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.contact")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.type")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.date")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.guests")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.budget")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.place")}</th>
                <th className="px-4 py-3">{adminT(locale, "common.status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3">
                    <Link href={`/admin/eventos/${request.id}`} className="font-semibold text-candy hover:underline">{request.code}</Link>
                    {request.isDemo && <span className="ml-2 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">demo</span>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{request.contactName}</p>
                    <p className="text-[11px] text-muted dark:text-white/40">{request.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{request.eventType}</td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{date(request.eventDate)}</td>
                  <td className="px-4 py-3 text-xs">{request.guests}</td>
                  <td className="px-4 py-3 font-semibold">{request.budgetUsd ? formatPrice(Number(request.budgetUsd)) : "—"}</td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{request.place}<br /><span className="text-muted dark:text-white/35">{request.municipality?.name ?? "—"}</span></td>
                  <td className="px-4 py-3"><StatusBadge status={request.status} locale={locale} /></td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/eventos" params={{ q, status }} />
        </>
      )}
    </div>
  );
}
