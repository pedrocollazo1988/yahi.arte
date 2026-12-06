import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState, StatusBadge } from "@/components/admin/ui";
import { buttonClass, Field, Input, Select, Textarea } from "@/components/admin/forms";
import { deleteEventRequestAction, saveEventRequestAction } from "@/app/admin/gestion-actions";
import { ListSearch, Pagination } from "@/components/admin/list-tools";
import { statusLabel } from "@/lib/status-labels";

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

  const [requests, total, municipalities] = await Promise.all([
    prisma.eventRequest.findMany({ where, include: { municipality: true, customer: true }, orderBy: { createdAt: "desc" }, skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.eventRequest.count({ where }),
    prisma.municipality.findMany({ include: { province: true }, orderBy: [{ province: { code: "asc" } }, { name: "asc" }] })
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const date = (value: Date) => new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { day: "2-digit", month: "short", year: "numeric" }).format(value);

  return (
    <div>
      <AdminPageHeader
        eyebrow={adminT(locale, "group.events")}
        title={adminT(locale, "events.title")}
        text={adminT(locale, "events.subtitle")}
        actions={<a href="#nuevo-evento" className="inline-flex h-9 items-center gap-2 rounded-full bg-copper-solid px-4 text-xs font-semibold text-white"><Plus className="h-3.5 w-3.5" /> {adminT(locale, "events.new")}</a>}
      />

      <AdminCard className="mb-5">
        <details id="nuevo-evento">
          <summary className="cursor-pointer font-serif text-xl">{locale === "es" ? "Nueva solicitud de evento" : "New event request"}</summary>
          <form action={saveEventRequestAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Field label={adminT(locale, "events.contact")}><Input name="contactName" required /></Field>
            <Field label="Email"><Input name="email" type="email" required /></Field>
            <Field label="Teléfono"><Input name="phone" required placeholder="+53…" /></Field>
            <Field label={adminT(locale, "events.type")}><Input name="eventType" required placeholder={locale === "es" ? "Cumpleaños, boda…" : "Birthday, wedding…"} /></Field>
            <Field label={adminT(locale, "events.date")}><Input type="date" name="eventDate" required /></Field>
            <Field label={locale === "es" ? "Hora" : "Time"}><Input name="startTime" placeholder="18:00" /></Field>
            <Field label={adminT(locale, "events.guests")}><Input name="guests" type="number" min="0" defaultValue="0" /></Field>
            <Field label={adminT(locale, "events.budget")}><Input name="budget" type="number" min="0" step="0.01" /></Field>
            <Field label={adminT(locale, "events.place")} className="sm:col-span-2"><Input name="place" required /></Field>
            <Field label={locale === "es" ? "Municipio" : "Municipality"} className="sm:col-span-2"><Select name="municipalityId" defaultValue=""><option value="">—</option>{municipalities.map((municipality) => <option key={municipality.id} value={municipality.id}>{municipality.province.name} · {municipality.name}</option>)}</Select></Field>
            <Field label={locale === "es" ? "Estilo" : "Style"}><Input name="style" /></Field>
            <Field label={locale === "es" ? "Colores" : "Colors"}><Input name="colors" /></Field>
            <Field label={adminT(locale, "common.status")}><Select name="status" defaultValue="NEW">{statuses.map((status) => <option key={status} value={status}>{statusLabel(status, locale)}</option>)}</Select></Field>
            <Field label={locale === "es" ? "Prioridad" : "Priority"}><Select name="priority" defaultValue="medium"><option value="low">low</option><option value="medium">medium</option><option value="high">high</option></Select></Field>
            <Field label={locale === "es" ? "Notas" : "Notes"} className="sm:col-span-2 lg:col-span-4"><Textarea name="notes" className="min-h-16" /></Field>
            <div className="sm:col-span-2 lg:col-span-4"><button type="submit" className={buttonClass}>{locale === "es" ? "Guardar solicitud" : "Save request"}</button></div>
          </form>
        </details>
      </AdminCard>

      <ListSearch action="/admin/eventos" q={q} placeholder={`${adminT(locale, "events.contact")}, ${adminT(locale, "events.place")}…`}>
        <select name="status" defaultValue={status ?? ""} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          <option value="">{adminT(locale, "common.status")}: {adminT(locale, "common.all")}</option>
          {statuses.map((value) => <option key={value} value={value}>{statusLabel(value, locale)}</option>)}
        </select>
      </ListSearch>

      {requests.length === 0 ? <EmptyState title={adminT(locale, "common.noResults")} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr>
                <th className="px-4 py-3">{adminT(locale, "events.request")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.contact")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.type")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.date")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.guests")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.budget")}</th>
                <th className="px-4 py-3">{adminT(locale, "events.place")}</th>
                <th className="px-4 py-3">{adminT(locale, "common.status")}</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3">
                    <Link href={`/admin/eventos/${request.id}`} className="font-semibold text-copper hover:underline">{request.code}</Link>
                    {request.isDemo && <span className="ml-2 rounded-full bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">demo</span>}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-medium">{request.contactName}</p>
                    <p className="text-[11px] text-muted dark:text-white/55">{request.phone}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{request.eventType}</td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{date(request.eventDate)}</td>
                  <td className="px-4 py-3 text-xs">{request.guests}</td>
                  <td className="px-4 py-3 font-semibold">{request.budgetUsd ? formatPrice(Number(request.budgetUsd)) : "—"}</td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{request.place}<br /><span className="text-muted dark:text-white/50">{request.municipality?.name ?? "—"}</span></td>
                  <td className="px-4 py-3"><StatusBadge status={request.status} locale={locale} /></td>
                  <td className="px-4 py-3"><form action={deleteEventRequestAction}><input type="hidden" name="id" value={request.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{locale === "es" ? "Eliminar" : "Delete"}</button></form></td>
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
