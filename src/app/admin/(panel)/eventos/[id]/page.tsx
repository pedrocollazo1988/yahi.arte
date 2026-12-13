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
import { buttonClass, buttonGhostClass, Field, Input, Select, Textarea } from "@/components/admin/forms";
import { updateEventStatusAction } from "@/app/admin/actions";
import { deleteEventRequestAction, saveEventRequestAction } from "@/app/admin/gestion-actions";
import { statusLabel } from "@/lib/status-labels";
import { markEventPaymentAction, savePaymentPlanAction } from "@/app/admin/tienda-actions";

const PLAN_MESSAGES: Record<string, { tone: "ok" | "error"; text: string }> = {
  ok: { tone: "ok", text: "Plan de pagos guardado." },
  invalid: { tone: "error", text: "Revisa el plan: el total debe ser mayor que 0, la seña entre 0 y 100 % y hasta 6 plazos." },
  late: { tone: "error", text: "No da tiempo a cobrar en plazos antes del evento. Usa menos días de margen o un solo pago." },
  paid: { tone: "error", text: "Ya hay pagos cobrados: no se puede rehacer el plan. Marca los cobros uno a uno." }
};
const paymentLabel = (type: string) => type === "deposit" ? "Seña" : type.startsWith("installment-") ? `Plazo ${type.split("-")[1]}` : type;
const PRIORITY: Record<string, string> = { low: "Baja", medium: "Media", high: "Alta" };
const SOURCE: Record<string, string> = { web: "Web", whatsapp: "WhatsApp", admin: "Panel", phone: "Teléfono", instagram: "Instagram", facebook: "Facebook" };

export default async function EventDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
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
  const municipalities = await prisma.municipality.findMany({ include: { province: true }, orderBy: [{ province: { code: "asc" } }, { name: "asc" }] });
  const canEdit = hasPermission(auth, "events.edit");
  const canDelete = hasPermission(auth, "events.delete");
  const date = (value: Date) => new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "long" }).format(value);
  const event = request.events[0];
  const statuses = ["NEW", "CONTACTED", "QUOTE_SENT", "DEPOSIT_RECEIVED", "CONFIRMED", "COMPLETED", "LOST"];

  return (
    <div>
      <Link href="/admin/eventos" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-copper dark:text-white/55">
        <ArrowLeft className="h-3.5 w-3.5" /> {adminT(locale, "events.title")}
      </Link>
      <AdminPageHeader
        eyebrow={request.code}
        title={request.contactName}
        text={`${request.eventType} · ${date(request.eventDate)}`}
        actions={<><StatusBadge status={request.status} locale={locale} />{request.isDemo && <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">DEMO</span>}</>}
      />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">Solicitud</h2>
            <div className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-copper" /> {request.phone}</p>
              {request.idCard && <p className="flex items-center gap-2 text-xs"><span className="font-semibold text-copper">CI</span> {request.idCard}</p>}
              {request.depositPercent > 0 && <p className="flex items-center gap-2 text-xs font-semibold text-copper">Quiere reservar con anticipo del {request.depositPercent} %{request.budgetUsd ? ` (≈ ${formatPrice(Number(request.budgetUsd) * request.depositPercent / 100)})` : ""}</p>}
              <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-copper" /> {date(request.eventDate)} {request.startTime ? `· ${request.startTime}` : ""}</p>
              <p className="flex items-center gap-2"><Users className="h-4 w-4 text-copper" /> {request.guests} invitados</p>
              <p className="flex items-center gap-2"><Wallet className="h-4 w-4 text-copper" /> {request.budgetUsd ? formatPrice(Number(request.budgetUsd)) : "Sin presupuesto"}</p>
              <p className="flex items-start gap-2 sm:col-span-2"><MapPin className="mt-0.5 h-4 w-4 text-copper" /> {request.place} · {request.municipality?.name ?? "—"} · {request.municipality?.province.name ?? "—"}</p>
            </div>
            {request.style && <p className="mt-4 text-sm text-muted dark:text-white/50">Estilo: {request.style} {request.colors ? `· Colores: ${request.colors}` : ""}</p>}
            {request.notes && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-ivory p-3 text-sm text-ink/70 dark:bg-white/5 dark:text-white/55">{request.notes}</p>}
            {request.services && <pre className="mt-3 overflow-x-auto rounded-xl bg-ivory p-3 text-xs text-ink/65 dark:bg-white/5 dark:text-white/55">{JSON.stringify(request.services, null, 2)}</pre>}
          </AdminCard>

          {event && (
            <AdminCard>
              <h2 className="font-serif text-xl">Evento confirmado</h2>
              <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                <div><p className="text-xs uppercase tracking-wide text-muted dark:text-white/50">Total</p><p className="mt-1 font-semibold">{formatPrice(Number(event.totalUsd))}</p></div>
                <div><p className="text-xs uppercase tracking-wide text-muted dark:text-white/50">Anticipo</p><p className="mt-1 font-semibold">{formatPrice(Number(event.depositUsd))}</p></div>
                <div><p className="text-xs uppercase tracking-wide text-muted dark:text-white/50">Saldo</p><p className="mt-1 font-semibold">{formatPrice(Number(event.balanceUsd))}</p></div>
              </div>
              <div className="mt-4 space-y-2">
                {event.quotes.map((quote) => (
                  <div key={quote.id} className="flex items-center justify-between rounded-xl border border-ink/8 p-3 text-sm dark:border-white/10">
                    <span>Cotización v{quote.version} · {formatPrice(Number(quote.totalUsd))}</span><StatusBadge status={quote.status} locale={locale} />
                  </div>
                ))}
                {[...event.payments].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime()).map((payment) => (
                  <div key={payment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/8 p-3 text-sm dark:border-white/10">
                    <span>{paymentLabel(payment.type)} · {formatPrice(Number(payment.amountUsd))} <span className="text-xs text-muted dark:text-white/55">· vence {date(payment.dueDate)}</span></span>
                    <span className="flex items-center gap-2">
                      <StatusBadge status={payment.status === "paid" ? "PAID" : "PENDING"} locale={locale} />
                      {canEdit && (
                        <form action={markEventPaymentAction}>
                          <input type="hidden" name="id" value={payment.id} />
                          <input type="hidden" name="requestId" value={request.id} />
                          <input type="hidden" name="paid" value={payment.status === "paid" ? "0" : "1"} />
                          <button className={buttonGhostClass}>{payment.status === "paid" ? "Deshacer" : "Marcar cobrado"}</button>
                        </form>
                      )}
                    </span>
                  </div>
                ))}
              </div>
            </AdminCard>
          )}

          {canEdit && (
            <AdminCard>
              <h2 className="font-serif text-xl">Aparta tu fecha en plazos</h2>
              <p className="mt-1 text-xs text-muted dark:text-white/55">Crea la seña y los plazos iguales hasta unos días antes del evento. Se puede rehacer mientras no haya cobros.</p>
              {plan && PLAN_MESSAGES[plan] && (
                <p className={PLAN_MESSAGES[plan].tone === "ok" ? "mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-300" : "mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300"}>{PLAN_MESSAGES[plan].text}</p>
              )}
              <form action={savePaymentPlanAction} className="mt-4 grid gap-3 sm:grid-cols-4">
                <input type="hidden" name="requestId" value={request.id} />
                <Field label="Total (USD)"><Input type="number" name="total" min={1} step="0.01" required defaultValue={event ? Number(event.totalUsd) || "" : request.budgetUsd ? Number(request.budgetUsd) : ""} /></Field>
                <Field label="Seña (%)"><Input type="number" name="depositPct" min={0} max={100} defaultValue={30} /></Field>
                <Field label="Plazos"><Select name="installments" defaultValue="2">{[0, 1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n === 0 ? "Pago único" : n}</option>)}</Select></Field>
                <Field label="Último pago (días antes)"><Input type="number" name="finalDays" min={0} max={60} defaultValue={7} /></Field>
                <label className="flex items-center gap-2 text-xs text-ink/70 sm:col-span-3 dark:text-white/65">
                  <input type="checkbox" name="notify" defaultChecked className="h-4 w-4 accent-copper-solid" /> Enviar el plan al cliente ({request.email})
                </label>
                <button type="submit" className={buttonClass}>Guardar plan</button>
              </form>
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
            ) : <p className="mt-3 text-sm text-muted dark:text-white/55">Sin tareas todavía.</p>}
          </AdminCard>
        </div>

        <aside className="space-y-5">
          {canEdit && (
            <AdminCard>
              <details>
                <summary className="cursor-pointer font-serif text-xl">{locale === "es" ? "Editar solicitud" : "Edit request"}</summary>
                <form action={saveEventRequestAction} className="mt-4 space-y-2">
                  <input type="hidden" name="id" value={request.id} />
                  <Field label={adminT(locale, "events.contact")}><Input name="contactName" defaultValue={request.contactName} required /></Field>
                  <Field label="Email"><Input name="email" type="email" defaultValue={request.email} required /></Field>
                  <Field label="Teléfono"><Input name="phone" defaultValue={request.phone} required /></Field>
                  <Field label={adminT(locale, "events.type")}><Input name="eventType" defaultValue={request.eventType} required /></Field>
                  <Field label={adminT(locale, "events.date")}><Input type="date" name="eventDate" defaultValue={request.eventDate.toISOString().slice(0, 10)} required /></Field>
                  <Field label={locale === "es" ? "Hora" : "Time"}><Input name="startTime" defaultValue={request.startTime ?? ""} /></Field>
                  <Field label={adminT(locale, "events.guests")}><Input name="guests" type="number" min="0" defaultValue={request.guests} /></Field>
                  <Field label={adminT(locale, "events.budget")}><Input name="budget" type="number" min="0" step="0.01" defaultValue={request.budgetUsd ? Number(request.budgetUsd) : ""} /></Field>
                  <Field label={adminT(locale, "events.place")}><Input name="place" defaultValue={request.place} required /></Field>
                  <Field label={locale === "es" ? "Municipio" : "Municipality"}><Select name="municipalityId" defaultValue={request.municipalityId ?? ""}><option value="">—</option>{municipalities.map((municipality) => <option key={municipality.id} value={municipality.id}>{municipality.province.name} · {municipality.name}</option>)}</Select></Field>
                  <Field label={locale === "es" ? "Estilo" : "Style"}><Input name="style" defaultValue={request.style ?? ""} /></Field>
                  <Field label={locale === "es" ? "Colores" : "Colors"}><Input name="colors" defaultValue={request.colors ?? ""} /></Field>
                  <Field label={adminT(locale, "common.status")}><Select name="status" defaultValue={request.status}>{statuses.map((status) => <option key={status} value={status}>{statusLabel(status, locale)}</option>)}</Select></Field>
                  <Field label={locale === "es" ? "Prioridad" : "Priority"}><Select name="priority" defaultValue={request.priority}><option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option></Select></Field>
                  <Field label={locale === "es" ? "Notas" : "Notes"}><Textarea name="notes" defaultValue={request.notes ?? ""} className="min-h-16" /></Field>
                  <button type="submit" className={buttonClass}>{adminT(locale, "common.save")}</button>
                </form>
              </details>
            </AdminCard>
          )}
          {canEdit && (
            <AdminCard>
              <h2 className="font-serif text-xl">Cambiar estado</h2>
              <form action={updateEventStatusAction} className="mt-4 space-y-2">
                <input type="hidden" name="requestId" value={request.id} />
                <select name="status" defaultValue={request.status} className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
                  {statuses.map((status) => <option key={status} value={status}>{statusLabel(status, locale)}</option>)}
                </select>
                <input name="note" placeholder="Nota o motivo de pérdida" className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5" />
                <button type="submit" className="h-10 w-full rounded-full bg-copper-solid text-xs font-semibold text-white">{adminT(locale, "common.save")}</button>
              </form>
            </AdminCard>
          )}
          <AdminCard>
            <h2 className="font-serif text-xl">Cliente</h2>
            <p className="mt-3 text-sm">{request.customer?.name ?? request.contactName}</p>
            <p className="mt-1 text-xs text-muted dark:text-white/55">{request.email}</p>
            <p className="mt-1 text-xs text-muted dark:text-white/55">Asignado a: {request.assignee?.name ?? "—"}</p>
          </AdminCard>
          <AdminCard>
            <h2 className="font-serif text-xl">Origen</h2>
            <p className="mt-3 text-sm">{SOURCE[request.source] ?? request.source}</p>
            <p className="mt-1 text-xs text-muted dark:text-white/55">Prioridad: {PRIORITY[request.priority] ?? request.priority}</p>
          </AdminCard>
          {canDelete && (
            <AdminCard>
              <h2 className="font-serif text-xl text-red-600">{locale === "es" ? "Eliminar" : "Delete"}</h2>
              <form action={deleteEventRequestAction} className="mt-3">
                <input type="hidden" name="id" value={request.id} />
                <button type="submit" className={buttonGhostClass}>{locale === "es" ? "Eliminar solicitud" : "Delete request"}</button>
              </form>
            </AdminCard>
          )}
        </aside>
      </div>
    </div>
  );
}
