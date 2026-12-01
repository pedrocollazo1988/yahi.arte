import Link from "next/link";
import { ArrowRight, Banknote, CheckCircle2, CreditCard, Plus, Receipt, RefreshCw, Wallet } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { createRefundAction, decideRefundAction, recordPaymentAction, reviewPaymentProofAction, saveCashCloseAction, togglePaymentMethodAction } from "@/app/admin/fase2-actions";
import { deleteCashCloseAction, deleteRefundAction } from "@/app/admin/gestion-actions";

const today = () => new Date().toISOString().slice(0, 10);

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("payments.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;

  const [proofs, payments, orders, refunds, cashCloses, methods, stats] = await Promise.all([
    prisma.paymentProof.findMany({ where: { status: "pending" }, orderBy: { createdAt: "desc" }, take: 30, include: { order: { include: { customer: true } }, payment: { include: { method: true } } } }),
    prisma.payment.findMany({ orderBy: { createdAt: "desc" }, take: 25, include: { order: true, event: true, method: true, confirmer: true } }),
    prisma.order.findMany({ where: { paymentStatus: { in: ["PENDING", "REVIEW", "PARTIAL"] }, status: { not: "CANCELLED" } }, orderBy: { createdAt: "desc" }, take: 120, include: { customer: true } }),
    prisma.refund.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { order: true, payment: true } }),
    prisma.cashClose.findMany({ orderBy: { date: "desc" }, take: 8, include: { closer: true } }),
    prisma.paymentMethod.findMany({ orderBy: { position: "asc" } }),
    Promise.all([
      prisma.payment.aggregate({ _sum: { amountUsd: true }, where: { status: "PAID" } }),
      prisma.paymentProof.count({ where: { status: "pending" } }),
      prisma.refund.aggregate({ _sum: { amountUsd: true }, where: { status: "approved" } }),
      prisma.payment.count({ where: { createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) } } })
    ])
  ]);
  const [paidTotal, pendingProofs, refundedTotal, todayCount] = stats;
  const lastClose = cashCloses[0];
  const dateLabel = (value: Date | null) => value ? new Intl.DateTimeFormat(es ? "es-CU" : "en", { dateStyle: "medium" }).format(value) : "—";

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Ventas" : "Sales"}
        title={es ? "Pagos y conciliación" : "Payments & reconciliation"}
        text={es ? "Revisa comprobantes, registra cobros, emite reembolsos y cierra la caja del día." : "Review proofs, record payments, issue refunds and close the daily cash drawer."}
        actions={<Link href="/admin/pedidos" className={buttonGhostClass}>{es ? "Pedidos" : "Orders"} <ArrowRight className="h-3.5 w-3.5" /></Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Operación guardada." : "Operation saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo completar la operación. Revisa los datos." : "The operation could not be completed. Check the data."}</Notice></div>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={es ? "Cobrado" : "Collected"} value={formatPrice(Number(paidTotal._sum.amountUsd ?? 0))} icon={<Wallet className="h-4 w-4" />} tone="success" />
        <StatCard label={es ? "Comprobantes pendientes" : "Pending proofs"} value={String(pendingProofs)} icon={<Receipt className="h-4 w-4" />} tone="warning" />
        <StatCard label={es ? "Reembolsado" : "Refunded"} value={formatPrice(Number(refundedTotal._sum.amountUsd ?? 0))} icon={<RefreshCw className="h-4 w-4" />} />
        <StatCard label={es ? "Pagos de hoy" : "Payments today"} value={String(todayCount)} icon={<CreditCard className="h-4 w-4" />} tone="copper-deep" />
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.25fr_0.75fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Comprobantes por revisar" : "Proofs to review"}</h2>
            <p className="mt-1 text-xs text-muted dark:text-white/55">{es ? "Al aprobar, el pedido pasa a pagado y se crea el pago si falta." : "Approving marks the order paid and creates the payment when missing."}</p>
            {proofs.length === 0 ? <p className="mt-4 text-sm text-muted dark:text-white/55">{es ? "No hay comprobantes pendientes." : "No pending proofs."}</p> : (
              <div className="mt-4 space-y-3">
                {proofs.map((proof) => (
                  <div key={proof.id} className="rounded-2xl border border-ink/8 p-4 dark:border-white/10">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold">{proof.order?.code ?? proof.payment?.id ?? proof.id}</p>
                        <p className="text-xs text-muted dark:text-white/55">{proof.order?.customer?.name ?? proof.order?.buyerName ?? "—"} · {dateLabel(proof.createdAt)}</p>
                        {proof.payment && <p className="mt-1 text-[11px] text-muted dark:text-white/50">{proof.payment.method.nameEs} · {formatPrice(Number(proof.payment.amountUsd))}</p>}
                      </div>
                      <a href={proof.fileUrl} target="_blank" rel="noreferrer" className="text-[11px] font-semibold text-copper hover:underline">{es ? "Ver comprobante" : "View proof"}</a>
                    </div>
                    <div className="mt-3 flex flex-wrap items-end gap-2">
                      <form action={reviewPaymentProofAction} className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="id" value={proof.id} />
                        <input type="hidden" name="decision" value="approve" />
                        <Field label={es ? "Nota (opcional)" : "Note (optional)"}><Input name="reason" className="w-56" /></Field>
                        <button type="submit" className={buttonClass}><CheckCircle2 className="h-4 w-4" /> {es ? "Aprobar" : "Approve"}</button>
                      </form>
                      <form action={reviewPaymentProofAction} className="flex flex-wrap items-end gap-2">
                        <input type="hidden" name="id" value={proof.id} />
                        <input type="hidden" name="decision" value="reject" />
                        <Field label={es ? "Motivo" : "Reason"}><Input name="reason" className="w-56" required /></Field>
                        <button type="submit" className={buttonGhostClass}>{es ? "Rechazar" : "Reject"}</button>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Registrar un cobro" : "Record a payment"}</h2>
            <form action={recordPaymentAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <Field label={es ? "Pedido" : "Order"} className="sm:col-span-2">
                <Select name="orderId" required defaultValue="">
                  <option value="">{es ? "Seleccionar pedido" : "Select order"}</option>
                  {orders.map((order) => <option key={order.id} value={order.id}>{order.code} · {order.customer?.name ?? order.buyerName} · {formatPrice(Number(order.totalUsd))}</option>)}
                </Select>
              </Field>
              <Field label={es ? "Método" : "Method"}>
                <Select name="methodId" required defaultValue="">
                  <option value="">{es ? "Seleccionar" : "Select"}</option>
                  {methods.filter((method) => method.active).map((method) => <option key={method.id} value={method.id}>{es ? method.nameEs : method.nameEn}</option>)}
                </Select>
              </Field>
              <Field label={es ? "Importe (USD)" : "Amount (USD)"}><Input name="amount" type="number" min="0.01" step="0.01" required /></Field>
              <Field label={es ? "Estado" : "Status"}><Select name="status" defaultValue="PAID"><option value="PAID">{es ? "Pagado" : "Paid"}</option><option value="PARTIAL">{es ? "Parcial" : "Partial"}</option><option value="REVIEW">{es ? "Por confirmar" : "Review"}</option><option value="PENDING">{es ? "Pendiente" : "Pending"}</option></Select></Field>
              <Field label={es ? "Referencia" : "Reference"}><Input name="reference" placeholder={es ? "Transferencia, efectivo…" : "Transfer, cash…"} /></Field>
              <div className="sm:col-span-2 lg:col-span-3"><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Registrar pago" : "Record payment"}</button></div>
            </form>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Últimos pagos" : "Recent payments"}</h2>
            {payments.length === 0 ? <p className="mt-3 text-sm text-muted dark:text-white/55">{es ? "Todavía no hay pagos." : "No payments yet."}</p> : (
              <div className="mt-3 overflow-x-auto">
                <AdminTable>
                  <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55"><tr><th className="px-3 py-2">{es ? "Pedido" : "Order"}</th><th className="px-3 py-2">{es ? "Método" : "Method"}</th><th className="px-3 py-2">{es ? "Fecha" : "Date"}</th><th className="px-3 py-2">{es ? "Estado" : "Status"}</th><th className="px-3 py-2 text-right">{es ? "Importe" : "Amount"}</th></tr></thead>
                  <tbody className="divide-y divide-ink/5 dark:divide-white/5">
                    {payments.map((payment) => (
                      <tr key={payment.id}>
                        <td className="px-3 py-2 text-xs">{payment.order?.code ?? payment.event?.requestId ?? "—"}</td>
                        <td className="px-3 py-2 text-xs">{es ? payment.method.nameEs : payment.method.nameEn}</td>
                        <td className="px-3 py-2 text-xs text-muted dark:text-white/50">{dateLabel(payment.createdAt)}</td>
                        <td className="px-3 py-2"><StatusBadge status={payment.status} locale={locale} /></td>
                        <td className="px-3 py-2 text-right text-xs font-semibold">{formatPrice(Number(payment.amountUsd))}</td>
                      </tr>
                    ))}
                  </tbody>
                </AdminTable>
              </div>
            )}
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Cierre de caja" : "Cash close"}</h2>
            {lastClose && <p className="mt-1 text-[11px] text-muted dark:text-white/50">{es ? "Último" : "Last"}: {dateLabel(lastClose.date)} · {formatPrice(Number(lastClose.differenceUsd))}</p>}
            <form action={saveCashCloseAction} className="mt-3 space-y-3">
              <Field label={es ? "Fecha" : "Date"}><Input type="date" name="date" defaultValue={today()} required /></Field>
              <Field label={es ? "Fondo inicial" : "Opening cash"}><Input name="opening" type="number" min="0" step="0.01" defaultValue={lastClose ? Number(lastClose.openingCashUsd) : 0} /></Field>
              <Field label={es ? "Efectivo recibido" : "Cash received"}><Input name="cash" type="number" min="0" step="0.01" defaultValue="0" /></Field>
              <Field label={es ? "Depósitos" : "Deposits"}><Input name="deposits" type="number" min="0" step="0.01" defaultValue="0" /></Field>
              <Field label={es ? "Notas" : "Notes"}><Textarea name="notes" className="min-h-16" /></Field>
              <button type="submit" className={buttonClass}><Banknote className="h-4 w-4" /> {es ? "Cerrar caja" : "Close cash"}</button>
            </form>
            {cashCloses.length > 0 && <div className="mt-4 divide-y divide-ink/5 text-xs dark:divide-white/5">{cashCloses.slice(0, 4).map((close) => <div key={close.id} className="flex items-center justify-between gap-2 py-2"><span>{dateLabel(close.date)}</span><span className={Number(close.differenceUsd) === 0 ? "text-emerald-600" : "text-red-600"}>{formatPrice(Number(close.differenceUsd))}</span><form action={deleteCashCloseAction}><input type="hidden" name="id" value={close.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{es ? "Borrar" : "Delete"}</button></form></div>)}</div>}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Reembolsos" : "Refunds"}</h2>
            <form action={createRefundAction} className="mt-3 space-y-3">
              <Field label={es ? "Pedido" : "Order"}>
                <Select name="orderId" required defaultValue=""><option value="">{es ? "Seleccionar" : "Select"}</option>{orders.map((order) => <option key={order.id} value={order.id}>{order.code} · {formatPrice(Number(order.totalUsd))}</option>)}</Select>
              </Field>
              <Field label={es ? "Importe (USD)" : "Amount (USD)"}><Input name="amount" type="number" min="0.01" step="0.01" required /></Field>
              <Field label={es ? "Motivo" : "Reason"}><Input name="reason" required /></Field>
              <button type="submit" className={buttonGhostClass}><RefreshCw className="h-3.5 w-3.5" /> {es ? "Solicitar reembolso" : "Request refund"}</button>
            </form>
            <div className="mt-4 space-y-2">
              {refunds.length === 0 ? <p className="text-xs text-muted dark:text-white/50">{es ? "Sin reembolsos." : "No refunds."}</p> : refunds.map((refund) => (
                <div key={refund.id} className="rounded-xl bg-ivory p-2 text-xs dark:bg-white/5">
                  <div className="flex items-center justify-between gap-2"><Link href={`/admin/pedidos/${refund.orderId}`} className="font-semibold text-copper">{refund.order.code}</Link><StatusBadge status={refund.status === "approved" ? "REFUNDED" : refund.status === "rejected" ? "FAILED" : "PENDING"} locale={locale} /></div>
                  <p className="mt-1 text-[11px] text-muted dark:text-white/50">{formatPrice(Number(refund.amountUsd))} · {refund.reason}</p>
                  {refund.status === "pending" && (
                    <div className="mt-2 flex gap-2">
                      <form action={decideRefundAction}><input type="hidden" name="id" value={refund.id} /><input type="hidden" name="decision" value="approved" /><button type="submit" className="text-[10px] font-semibold text-emerald-700">{es ? "Aprobar" : "Approve"}</button></form>
                      <form action={decideRefundAction}><input type="hidden" name="id" value={refund.id} /><input type="hidden" name="decision" value="rejected" /><button type="submit" className="text-[10px] font-semibold text-red-600">{es ? "Rechazar" : "Reject"}</button></form>
                      <form action={deleteRefundAction}><input type="hidden" name="id" value={refund.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{es ? "Borrar" : "Delete"}</button></form>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Métodos de pago" : "Payment methods"}</h2>
            <div className="mt-3 divide-y divide-ink/5 dark:divide-white/5">
              {methods.map((method) => (
                <div key={method.id} className="flex items-center justify-between py-2 text-sm">
                  <div><p className="font-medium">{es ? method.nameEs : method.nameEn}</p><p className="text-[10px] text-muted dark:text-white/50">{method.commissionPct.toString()}% · {method.active ? (es ? "Activo" : "Active") : (es ? "Inactivo" : "Inactive")}</p></div>
                  <form action={togglePaymentMethodAction}><input type="hidden" name="id" value={method.id} /><button type="submit" className="text-[10px] font-semibold text-copper">{method.active ? (es ? "Desactivar" : "Disable") : (es ? "Activar" : "Enable")}</button></form>
                </div>
              ))}
            </div>
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}
