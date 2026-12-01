import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Phone, Users, Wallet } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { hasPermission } from "@/lib/permissions";
import { AdminCard, AdminPageHeader, StatusBadge } from "@/components/admin/ui";
import { updateEventStatusAction } from "@/app/admin/actions";

export default async function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const auth = await requirePermission("events.view");
  const locale = await getAdminLocale();
  const { id } = await params;
  const request = await prisma.eventRequest.findUnique({
    where: { id },
    include: {
      customer: true,
      municipality: { include: { province: true } },
      assignee: true,
      events: { include: { quotes: true, tasks: true, payments: true } }
    }
  });
  if (!request) notFound();
  const canEdit = hasPermission(auth, "events.edit");
  const date = (value: Date) => new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "long" }).format(value);
  const event = request.events[0];
  const statuses = ["NEW", "CONTACTED", "QUOTE_SENT", "DEPOSIT_RECEIVED", "CONFIRMED", "COMPLETED", "LOST"];

  return (
    <div>
      <Link href="/admin/eventos" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-candy dark:text-white/45">
        <ArrowLeft className="h-3.5 w-3.5" /> {adminT(locale, "events.title")}
      </Link>
      <AdminPageHeader
        eyebrow={request.code}
        title={request.contactName}
        text={`${request.eventType} · ${date(request.eventDate)}`}
        actions={<><StatusBadge status={request.status} locale={locale} />{request.isDemo && <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">DEMO</span>}</>}
      />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">Solicitud</h2>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-candy" /> {request.phone}</p>
              <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-candy" /> {date(request.eventDate)} {request.startTime ? `· ${request.startTime}` : ""}</p>
              <p className="flex items-center gap-2"><Users className="h-4 w-4 text-candy" /> {request.guests} invitados</p>
              <p className="flex items-center gap-2"><Wallet className="h-4 w-4 text-candy" /> {request.budgetUsd ? formatPrice(Number(request.budgetUsd)) : "Sin presupuesto"}</p>
              <p className="flex items-start gap-2 sm:col-span-2"><MapPin className="mt-0.5 h-4 w-4 text-candy" /> {request.place} · {request.municipality?.name ?? "—"} · {request.municipality?.province.name ?? "—"}</p>
            </div>
            {request.style && <p className="mt-4 text-sm text-muted dark:text-white/50">Estilo: {request.style} {request.colors ? `· Colores: ${request.colors}` : ""}</p>}
            {request.notes && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-ivory p-3 text-sm text-ink/70 dark:bg-white/5 dark:text-white/55">{request.notes}</p>}
            {request.services && <pre className="mt-3 overflow-x-auto rounded-xl bg-ivory p-3 text-[11px] text-ink/65 dark:bg-white/5 dark:text-white/45">{JSON.stringify(request.services, null, 2)}</pre>}
          </AdminCard>

          {event && (
            <AdminCard>
              <h2 className="font-serif text-xl">Evento confirmado</h2>
              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div><p className="text-[10px] uppercase tracking-wide text-muted dark:text-white/35">Total</p><p className="mt-1 font-semibold">{formatPrice(Number(event.totalUsd))}</p></div>
                <div><p className="text-[10px] uppercase tracking-wide text-muted dark:text-white/35">Anticipo</p><p className="mt-1 font-semibold">{formatPrice(Number(event.depositUsd))}</p></div>
                <div><p className="text-[10px] uppercase tracking-wide text-muted dark:text-white/35">Saldo</p><p className="mt-1 font-semibold">{formatPrice(Number(event.balanceUsd))}</p></div>
              </div>
              <div className="mt-4 space-y-2">
                {event.quotes.map((quote) => (
                  <div key={quote.id} className="flex items-center justify-between rounded-xl border border-ink/8 p-3 text-sm dark:border-white/10">
                    <span>Cotización v{quote.version} · {formatPrice(Number(quote.totalUsd))}</span><StatusBadge status={quote.status} locale={locale} />
                  </div>
                ))}
                {event.payments.map((payment) => (
                  <div key={payment.id} className="flex items-center justify-between rounded-xl border border-ink/8 p-3 text-sm dark:border-white/10">
                    <span>{payment.type} · {formatPrice(Number(payment.amountUsd))}</span><StatusBadge status={payment.status} locale={locale} />
                  </div>
                ))}
              </div>
            </AdminCard>
          )}

          <AdminCard>
            <h2 className="font-serif text-xl">Tareas del evento</h2>
            {event?.tasks.length ? (
              <div className="mt-3 divide-y divide-ink/5 text-sm dark:divide-white/5">
                {event.tasks.map((task) => (
                  <div key={task.id} className="flex items-center justify-between py-2"><span>{task.title}</span><StatusBadge status={task.status} locale={locale} /></div>
                ))}
              </div>
            ) : <p className="mt-3 text-sm text-muted dark:text-white/40">Sin tareas todavía.</p>}
          </AdminCard>
        </div>

        <aside className="space-y-5">
          {canEdit && (
            <AdminCard>
              <h2 className="font-serif text-xl">Cambiar estado</h2>
              <form action={updateEventStatusAction} className="mt-4 space-y-2">
                <input type="hidden" name="requestId" value={request.id} />
                <select name="status" defaultValue={request.status} className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
                  {statuses.map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
                </select>
                <input name="note" placeholder="Nota o motivo de pérdida" className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5" />
                <button type="submit" className="h-10 w-full rounded-full bg-gradient-to-r from-candy to-grape text-xs font-semibold text-white">{adminT(locale, "common.save")}</button>
              </form>
            </AdminCard>
          )}
          <AdminCard>
            <h2 className="font-serif text-xl">Cliente</h2>
            <p className="mt-3 text-sm">{request.customer?.name ?? request.contactName}</p>
            <p className="mt-1 text-xs text-muted dark:text-white/45">{request.email}</p>
            <p className="mt-1 text-xs text-muted dark:text-white/45">Asignado a: {request.assignee?.name ?? "—"}</p>
          </AdminCard>
          <AdminCard>
            <h2 className="font-serif text-xl">Origen</h2>
            <p className="mt-3 text-sm capitalize">{request.source}</p>
            <p className="mt-1 text-xs text-muted dark:text-white/45">Prioridad: {request.priority}</p>
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}
