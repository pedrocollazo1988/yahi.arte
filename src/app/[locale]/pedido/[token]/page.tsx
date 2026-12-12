import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, Camera, MapPin, Package, Store } from "lucide-react";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/prisma";
import { Container, ButtonLink } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { OrderTicketActions } from "@/components/order-ticket-actions";
import { isCashMethod } from "@/lib/store-options";
import { ticketPath } from "@/lib/ticket-token";
import { statusLabel } from "@/lib/status-labels";
import { formatPrice } from "@/lib/utils";
import { site } from "@/lib/site";
import { CartThumb } from "@/components/cart-thumb";
import { itemImage, itemImageInclude } from "@/lib/item-image";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: loc === "es" ? "Tu pedido" : "Your order", description: "Yahi@rte", locale: loc, path: `/${loc}/pedido`, noindex: true });
}

const STEPS = ["PENDING", "PAYMENT_REVIEW", "PAID", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED"] as const;

// Seguimiento del pedido sin cuenta: se entra con el enlace seguro que llega por correo.
export default async function GuestOrderPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { locale: raw, token } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const es = locale === "es";
  if (!token || token.length < 20) notFound();
  const order = await prisma.order.findUnique({
    where: { accessToken: token },
    include: { items: { include: itemImageInclude }, proofs: { orderBy: { createdAt: "desc" } }, history: { orderBy: { createdAt: "asc" } }, payments: { include: { method: true } } }
  });
  if (!order) notFound();

  const steps = order.fulfillment === "pickup" ? STEPS.filter((step) => step !== "OUT_FOR_DELIVERY") : [...STEPS];
  const current = Math.max(0, steps.indexOf(order.status as (typeof STEPS)[number]));
  const cancelled = order.status === "CANCELLED" || order.status === "RETURNED";
  const date = order.deliveryDate ? new Intl.DateTimeFormat(es ? "es-CU" : "en", { dateStyle: "full", timeZone: "America/Havana" }).format(order.deliveryDate) : null;
  const ticket = ticketPath(order.id, locale);

  return (
    <>
      <PageIntro compact locale={locale} eyebrow={es ? "Seguimiento" : "Tracking"} title={`${es ? "Pedido" : "Order"} ${order.code}`} text={es ? "Guarda este enlace: con él puedes ver el estado de tu pedido y subir el comprobante de pago sin crear una cuenta." : "Keep this link to check your order and upload the payment proof without an account."} breadcrumb={[{ label: es ? "Tu pedido" : "Your order" }]} />
      <Container className="grid gap-8 py-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <section className="rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-serif text-xl text-ink dark:text-ivory">{es ? "Estado" : "Status"}</h2>
              <span className="rounded-full bg-copper/10 px-3 py-1 text-xs font-semibold text-mauve-deep dark:text-champagne">{statusLabel(order.status, locale)}</span>
            </div>
            {cancelled ? (
              <p className="mt-3 text-sm text-error">{es ? "Este pedido se canceló." : "This order was cancelled."}{order.cancelReason ? ` ${order.cancelReason}` : ""}</p>
            ) : (
              <ol className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {steps.map((step, index) => (
                  <li key={step} className={`rounded-field border px-3 py-2 text-xs ${index <= current ? "border-primary/40 bg-mauve-soft/40 font-semibold text-ink dark:bg-mauve/15 dark:text-ivory" : "border-line text-muted dark:border-ivory/10 dark:text-ivory/50"}`}>
                    {statusLabel(step, locale)}
                  </li>
                ))}
              </ol>
            )}
            <p className="mt-4 text-xs text-muted dark:text-ivory/60">{es ? "Pago" : "Payment"}: <strong>{statusLabel(order.paymentStatus, locale)}</strong></p>
          </section>

          {order.deliveryPhotoUrl && (
            <section className="rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised">
              <h2 className="flex items-center gap-2 font-serif text-xl text-ink dark:text-ivory"><Camera className="h-5 w-5 text-primary" /> {es ? "Foto de la entrega" : "Delivery photo"}</h2>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={order.deliveryPhotoUrl} alt={es ? "Foto de la entrega del regalo" : "Gift delivery photo"} className="mt-4 max-h-[460px] w-full rounded-field object-contain" />
            </section>
          )}

          <section className="rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised">
            <h2 className="flex items-center gap-2 font-serif text-xl text-ink dark:text-ivory"><Package className="h-5 w-5 text-primary" /> {es ? "Productos" : "Items"}</h2>
            <ul className="mt-3 divide-y divide-line text-sm dark:divide-ivory/10">
              {order.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5 text-ink/80 dark:text-ivory/70">
                  <CartThumb src={itemImage(item)} name={item.name} className="h-14 w-14 text-lg" />
                  <span className="min-w-0 flex-1 leading-snug">{item.name}<span className="mt-0.5 block text-xs text-muted dark:text-ivory/50">{item.quantity} × {formatPrice(Number(item.unitPriceUsd))}</span></span>
                  <span className="tabular-nums">{formatPrice(Number(item.unitPriceUsd) * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm dark:border-ivory/10">
              <div className="flex justify-between text-muted"><dt>Subtotal</dt><dd>{formatPrice(Number(order.subtotalUsd))}</dd></div>
              {Number(order.discountUsd) > 0 && <div className="flex justify-between text-success"><dt>{es ? "Descuento" : "Discount"} {order.couponCode}</dt><dd>-{formatPrice(Number(order.discountUsd))}</dd></div>}
              <div className="flex justify-between text-muted"><dt>{es ? "Envío" : "Shipping"}</dt><dd>{formatPrice(Number(order.shippingUsd))}</dd></div>
              <div className="flex justify-between font-semibold text-ink dark:text-ivory"><dt>Total</dt><dd className="font-serif text-xl">{formatPrice(Number(order.totalUsd))}</dd></div>
            </dl>
          </section>
        </div>

        <aside className="h-fit space-y-4 rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised">
          <p className="flex items-start gap-2 text-sm text-ink/80 dark:text-ivory/70">{order.fulfillment === "pickup" ? <Store className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> : <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />}{order.address}</p>
          {date && <p className="flex items-start gap-2 text-sm text-ink/80 dark:text-ivory/70"><CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary" />{date}{order.timeSlot ? ` · ${order.timeSlot}` : ""}</p>}
          {ticket && (
            <OrderTicketActions orderId={order.id} code={order.code} total={Number(order.totalUsd)} ticketPath={ticket} locale={locale} whatsappPhone={site.whatsapp} accessToken={token}
              proofs={order.proofs.map((proof) => ({ id: proof.id, fileUrl: proof.fileUrl, status: proof.status, createdAt: proof.createdAt.toISOString() }))}
              canUpload={!cancelled && order.paymentStatus !== "PAID" && !order.payments.some((payment) => isCashMethod(payment.method.key))} />
          )}
          <div className="border-t border-line pt-4 dark:border-ivory/10">
            <p className="text-xs text-muted dark:text-ivory/60">{es ? "¿Quieres ver todos tus pedidos juntos? Crea una cuenta con el mismo correo." : "Want all your orders in one place? Create an account with the same email."}</p>
            <ButtonLink href={`/entrar?modo=registro&email=${encodeURIComponent(order.buyerEmail ?? "")}`} className="mt-3 w-full">{es ? "Crear mi cuenta" : "Create my account"}</ButtonLink>
          </div>
        </aside>
      </Container>
    </>
  );
}
