import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, CreditCard, MapPin, Package, Phone, User } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { hasPermission } from "@/lib/permissions";
import { AdminCard, AdminPageHeader, AdminTable, StatusBadge } from "@/components/admin/ui";
import { PrintButton } from "@/components/admin/print-button";
import { buttonGhostClass } from "@/components/admin/forms";
import { updateOrderStatusAction, confirmPaymentAction } from "@/app/admin/actions";
import { deleteOrderAction } from "@/app/admin/gestion-actions";
import { statusLabel } from "@/lib/status-labels";
import { ticketPath } from "@/lib/ticket-token";
import { OrderTicketActions } from "@/components/order-ticket-actions";
import { MediaUpload } from "@/components/admin/media-upload";
import { saveDeliveryPhotoAction } from "@/app/admin/tienda-actions";
import QRCode from "qrcode";
import { cardSlug, dedicationFrom } from "@/lib/gift-message";
import { site } from "@/lib/site";

export default async function OrderDetailPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ foto?: string }> }) {
  const { foto } = await searchParams;
  const blobEnabled = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const auth = await requirePermission("orders.view");
  const locale = await getAdminLocale();
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      customer: { include: { addresses: true } },
      municipality: { include: { province: true } },
      province: true,
      slot: true,
      items: true,
      payments: { include: { method: true } },
      proofs: true,
      history: { orderBy: { createdAt: "desc" } },
      routeOrder: { include: { route: { include: { courier: true } } } }
    }
  });
  if (!order) notFound();
  const dedication = dedicationFrom(order.notesCustomer);
  const cardUrl = dedication ? `${site.url}/es/tarjeta/${cardSlug(order.id)}` : null;
  const cardQr = cardUrl ? await QRCode.toDataURL(cardUrl, { margin: 1, width: 240, color: { dark: "#231A1F", light: "#FFFFFF" } }).catch(() => null) : null;

  const date = (value: Date | null) => value ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value) : "—";
  const canEdit = hasPermission(auth, "orders.edit");
  const receiptPath = ticketPath(order.id, locale);
  const canDelete = hasPermission(auth, "orders.delete");
  const canConfirm = hasPermission(auth, "payments.confirm");
  const statuses = ["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW", "PAID", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"];

  return (
    <div>
      <Link href="/admin/pedidos" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-copper dark:text-white/55">
        <ArrowLeft className="h-3.5 w-3.5" /> {adminT(locale, "orders.title")}
      </Link>
      <AdminPageHeader
        eyebrow={order.code}
        title={adminT(locale, "orders.detail")}
        text={`${date(order.createdAt)} · ${order.channel}`}
        actions={
          <>
            <PrintButton />
            <StatusBadge status={order.status} locale={locale} />
            <StatusBadge status={order.paymentStatus} locale={locale} />
            {order.isDemo && <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-900/20 dark:text-amber-300">DEMO</span>}
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5">
          <AdminCard>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl">{adminT(locale, "orders.items")}</h2>
              <span className="text-sm font-semibold text-copper">{formatPrice(Number(order.totalUsd))}</span>
            </div>
            <AdminTable>
              <thead className="bg-ivory text-xs uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
                <tr>
                  <th className="px-4 py-3">Producto</th>
                  <th className="px-4 py-3">Cant.</th>
                  <th className="px-4 py-3">Precio</th>
                  <th className="px-4 py-3">Personalización</th>
                  <th className="px-4 py-3 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/5 dark:divide-white/5">
                {order.items.map((item) => (
                  <tr key={item.id}>
                    <td className="px-4 py-3 font-medium">{item.name}</td>
                    <td className="px-4 py-3">{item.quantity}</td>
                    <td className="px-4 py-3">{formatPrice(Number(item.unitPriceUsd))}</td>
                    <td className="px-4 py-3 text-xs text-muted dark:text-white/55">
                      {item.cardMessage && <p>“{item.cardMessage}”</p>}
                      {item.personalization ? <pre className="mt-1 max-w-xs whitespace-pre-wrap text-xs">{JSON.stringify(item.personalization, null, 2)}</pre> : null}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold">{formatPrice(Number(item.unitPriceUsd) * item.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </AdminTable>
            <div className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <p className="flex justify-between text-muted dark:text-white/55"><span>Subtotal</span><span>{formatPrice(Number(order.subtotalUsd))}</span></p>
              <p className="flex justify-between text-muted dark:text-white/55"><span>Envío</span><span>{formatPrice(Number(order.shippingUsd))}</span></p>
              <p className="flex justify-between text-muted dark:text-white/55"><span>Descuento</span><span>-{formatPrice(Number(order.discountUsd))}</span></p>
              <p className="flex justify-between font-semibold"><span>Total</span><span>{formatPrice(Number(order.totalUsd))}</span></p>
              {order.depositPercent > 0 && (
                <>
                  <p className="flex justify-between font-semibold text-copper"><span>Anticipo {order.depositPercent} %</span><span>{formatPrice(Number(order.depositUsd))}</span></p>
                  <p className="flex justify-between text-muted dark:text-white/55"><span>Resto al entregar</span><span>{formatPrice(Number(order.totalUsd) - Number(order.depositUsd))}</span></p>
                </>
              )}
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{adminT(locale, "orders.history")}</h2>
            <div className="mt-4 space-y-3">
              {order.history.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{adminT(locale, "common.noResults")}</p> : order.history.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 rounded-xl border border-ink/8 p-3 text-sm dark:border-white/10">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-copper" />
                  <div>
                    <p className="font-medium">{statusLabel(entry.toStatus, locale)}</p>
                    <p className="text-xs text-muted dark:text-white/55">{date(entry.createdAt)}{entry.note ? ` · ${entry.note}` : ""}</p>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>
        </div>

        <aside className="space-y-5">
          {canEdit && (
            <AdminCard>
              <h2 className="font-serif text-xl">{adminT(locale, "common.actions")}</h2>
              <form action={updateOrderStatusAction} className="mt-4 space-y-2">
                <input type="hidden" name="orderId" value={order.id} />
                <select name="status" defaultValue={order.status} className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
                  {statuses.map((status) => <option key={status} value={status}>{statusLabel(status, locale)}</option>)}
                </select>
                <input name="note" placeholder="Nota interna (opcional)" className="h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5" />
                <button type="submit" className="h-10 w-full rounded-full bg-copper-solid text-xs font-semibold text-white">{adminT(locale, "common.save")}</button>
              </form>
              {canConfirm && order.paymentStatus !== "PAID" && (
                <form action={confirmPaymentAction} className="mt-3">
                  <input type="hidden" name="orderId" value={order.id} />
                  <button type="submit" className="flex h-10 w-full items-center justify-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-900/20 dark:text-emerald-200">
                    <CreditCard className="h-4 w-4" /> {adminT(locale, "orders.confirmPayment")}
                  </button>
                </form>
              )}
            </AdminCard>
          )}

          <AdminCard>
            <h2 className="font-serif text-xl">Cliente</h2>
            <div className="mt-4 space-y-3 text-sm">
              <p className="flex items-center gap-2"><User className="h-4 w-4 text-copper" /> {order.customer?.name ?? order.buyerName}</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-copper" /> {order.buyerPhone}</p>
              {order.buyerIdCard && <p className="text-xs text-muted dark:text-white/55">Carné de identidad: <span className="font-semibold tabular-nums text-ink dark:text-white">{order.buyerIdCard}</span></p>}
              {order.buyerEmail && <p className="text-xs text-muted dark:text-white/55">{order.buyerEmail}</p>}
              <div className="border-t border-ink/8 pt-3 dark:border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted dark:text-white/50">Destinatario</p>
                <p className="mt-1">{order.recipientName ?? "—"}</p>
                <p className="text-xs text-muted dark:text-white/55">{order.recipientPhone ?? "—"}</p>
              </div>
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">Entrega</h2>
            <div className="mt-4 space-y-2 text-sm">
              <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 text-copper" /> {order.address ?? "—"}</p>
              <p className="text-xs text-muted dark:text-white/55">{order.municipality?.name ?? "—"} · {order.province?.name ?? "—"}</p>
              <p className="text-xs text-muted dark:text-white/55">{order.deliveryDate ? date(order.deliveryDate) : "—"} · {order.slot?.name ?? "—"}</p>
              {order.routeOrder && <p className="text-xs text-muted dark:text-white/55">Ruta: {order.routeOrder.route.courier.name}</p>}
            </div>
          </AdminCard>

          {dedication && cardUrl && cardQr && (
            <AdminCard>
              <h2 className="font-serif text-xl">Tarjeta digital</h2>
              <p className="mt-1 text-xs text-muted">Imprime este código QR en la tarjeta del regalo: al escanearlo, quien lo recibe ve la dedicatoria en el móvil.</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cardQr} alt="Código QR de la tarjeta digital" className="mt-3 h-40 w-40 rounded-xl border border-ink/10" />
              <a href={cardUrl} target="_blank" rel="noreferrer" className="mt-2 block break-all text-xs font-semibold text-copper">{cardUrl}</a>
            </AdminCard>
          )}

          <AdminCard>
            <h2 className="font-serif text-xl">Foto de la entrega</h2>
            <p className="mt-1 text-xs text-muted dark:text-white/55">Para quien regala desde fuera de Cuba: sube la foto al entregar y le avisamos por correo.</p>
            {foto === "ok" && <p className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-300">Foto guardada.</p>}
            {foto === "error" && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300">La dirección de la foto no es válida.</p>}
            {order.deliveryPhotoUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <a href={order.deliveryPhotoUrl} target="_blank" rel="noreferrer" className="mt-3 block"><img src={order.deliveryPhotoUrl} alt="Foto de la entrega" className="max-h-56 w-full rounded-xl object-cover" /></a>
            )}
            {canEdit && (
              <form action={saveDeliveryPhotoAction} className="mt-3 space-y-2">
                <input type="hidden" name="orderId" value={order.id} />
                <MediaUpload blobEnabled={blobEnabled} name="deliveryPhotoUrl" kind="image" defaultValue={order.deliveryPhotoUrl ?? undefined} />
                <label className="flex items-center gap-2 text-xs text-ink/70 dark:text-white/65">
                  <input type="checkbox" name="notify" defaultChecked={!order.deliveryPhotoUrl && Boolean(order.buyerEmail)} disabled={!order.buyerEmail} className="h-4 w-4 accent-copper-solid" />
                  {order.buyerEmail ? `Enviar la foto a ${order.buyerEmail}` : "El pedido no tiene correo del comprador"}
                </label>
                <button type="submit" className="h-10 w-full rounded-full bg-copper-solid text-xs font-semibold text-white">Guardar foto</button>
              </form>
            )}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">Pagos</h2>
            <div className="mt-4 space-y-2">
              {order.payments.length === 0 ? <p className="text-sm text-muted dark:text-white/55">Sin pagos registrados.</p> : order.payments.map((payment) => (
                <div key={payment.id} className="rounded-xl border border-ink/8 p-3 text-sm dark:border-white/10">
                  <div className="flex items-center justify-between"><span>{payment.method.nameEs}</span><StatusBadge status={payment.status} locale={locale} /></div>
                  <p className="mt-1 text-xs text-muted dark:text-white/55">{formatPrice(Number(payment.amountUsd))} · {payment.reference ?? "—"}</p>
                </div>
              ))}
              {order.proofs.map((proof) => (
                <a key={proof.id} href={proof.fileUrl} target="_blank" rel="noreferrer" className="block rounded-xl border border-dashed border-copper/30 p-3 text-xs text-copper">
                  Ver comprobante · {statusLabel(proof.status, locale)}
                </a>
              ))}
            </div>
          </AdminCard>

          {order.notesInternal && (
            <AdminCard>
              <h2 className="font-serif text-xl">{adminT(locale, "orders.notes")}</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm text-muted dark:text-white/55">{order.notesInternal}</p>
            </AdminCard>
          )}

          {receiptPath && (
            <AdminCard>
              <h2 className="font-serif text-xl">{locale === "es" ? "Ticket y comprobante" : "Receipt and proof"}</h2>
              <p className="mt-2 text-xs leading-5 text-muted dark:text-white/55">
                {locale === "es" ? "Descarga el PDF, envíalo por WhatsApp o sube el comprobante de pago del cliente." : "Download the PDF, send it via WhatsApp or upload the customer's payment proof."}
              </p>
              <OrderTicketActions
                orderId={order.id}
                code={order.code}
                total={Number(order.totalUsd)}
                ticketPath={receiptPath}
                locale={locale}
                whatsappPhone={order.buyerPhone}
                proofs={order.proofs.map((proof) => ({ id: proof.id, fileUrl: proof.fileUrl, status: proof.status, createdAt: proof.createdAt.toISOString() }))}
                admin
                canUpload={canEdit}
              />
            </AdminCard>
          )}

          <AdminCard>
            <p className="flex items-center gap-2 text-xs text-muted dark:text-white/55"><Package className="h-4 w-4" /> {statusLabel(order.orderType, locale)} · {statusLabel(order.channel, locale)} · {statusLabel(order.fulfillment.toUpperCase(), locale)}</p>
          </AdminCard>
          {canDelete && (
            <AdminCard>
              <h2 className="font-serif text-xl text-red-600">{locale === "es" ? "Eliminar pedido" : "Delete order"}</h2>
              <p className="mt-2 text-xs text-muted dark:text-white/55">{locale === "es" ? "Si tiene pagos o reembolsos se archivará como cancelado." : "If it has payments or refunds it will be archived as cancelled."}</p>
              <form action={deleteOrderAction} className="mt-3">
                <input type="hidden" name="id" value={order.id} />
                <button type="submit" className={buttonGhostClass}>{locale === "es" ? "Eliminar pedido" : "Delete order"}</button>
              </form>
            </AdminCard>
          )}
        </aside>
      </div>
    </div>
  );
}
