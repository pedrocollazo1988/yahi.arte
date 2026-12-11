import Link from "next/link";
import { BadgePercent, Gift, Mail, Megaphone, Plus, Send, Star, Ticket, Users } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import { cancelGiftCardAction, deleteCouponAction, issueGiftCardAction, moderateReviewAction, saveCampaignAction, saveCouponAction, saveSegmentAction, saveSubscriberAction, toggleAnnounceCouponAction, toggleCouponAction, updateCampaignStatusAction } from "@/app/admin/fase2-actions";
import { deleteCampaignAction, deleteReviewAction, deleteSegmentAction, deleteSubscriberAction, updateCampaignAction, updateSegmentAction, updateSubscriberAction } from "@/app/admin/gestion-actions";
import { statusLabel } from "@/lib/status-labels";

const today = () => new Date().toISOString().slice(0, 10);
const monthLater = () => new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);

export default async function MarketingPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("marketing.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;

  const [coupons, campaigns, segments, reviews, subscribers, loyalty, stats, giftCards] = await Promise.all([
    prisma.coupon.findMany({ orderBy: { validTo: "desc" }, take: 30, include: { _count: { select: { redemptions: true } } } }),
    prisma.campaign.findMany({ orderBy: { createdAt: "desc" }, take: 20, include: { segment: true } }),
    prisma.segment.findMany({ orderBy: { name: "asc" }, take: 30, include: { _count: { select: { campaigns: true } } } }),
    prisma.review.findMany({ orderBy: { createdAt: "desc" }, take: 30, include: { customer: true, product: true } }),
    prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.loyaltyAccount.findMany({ orderBy: { points: "desc" }, take: 10, include: { customer: true } }),
    Promise.all([
      prisma.coupon.count({ where: { active: true } }),
      prisma.subscriber.count({ where: { status: "active" } }),
      prisma.review.count({ where: { status: "pending" } }),
      prisma.campaign.count({ where: { status: { in: ["scheduled", "sent"] } } })
    ]),
    prisma.giftCard.findMany({ orderBy: { createdAt: "desc" }, take: 30 })
  ]);
  const announcedSetting = await prisma.setting.findUnique({ where: { key: "anuncio-cupon" } });
  const announcedId = (announcedSetting?.value as { couponId?: string } | null)?.couponId ?? null;
  const [activeCoupons, activeSubscribers, pendingReviews, activeCampaigns] = stats;
  const dateLabel = (value: Date | null) => value ? new Intl.DateTimeFormat(es ? "es-CU" : "en", { dateStyle: "medium" }).format(value) : "—";

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Marketing" : "Marketing"}
        title={es ? "Marketing y fidelización" : "Marketing & loyalty"}
        text={es ? "Cupones, campañas, segmentos, reseñas y suscriptores en un solo lugar." : "Coupons, campaigns, segments, reviews and subscribers in one place."}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Marketing actualizado." : "Marketing updated."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo completar la operación. Revisa los datos." : "The operation could not be completed. Check the data."}</Notice></div>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={es ? "Cupones activos" : "Active coupons"} value={String(activeCoupons)} icon={<Ticket className="h-4 w-4" />} />
        <StatCard label={es ? "Suscriptores" : "Subscribers"} value={String(activeSubscribers)} icon={<Mail className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={es ? "Reseñas pendientes" : "Pending reviews"} value={String(pendingReviews)} icon={<Star className="h-4 w-4" />} tone="warning" />
        <StatCard label={es ? "Campañas activas" : "Active campaigns"} value={String(activeCampaigns)} icon={<Megaphone className="h-4 w-4" />} tone="success" />
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Cupones y promociones" : "Coupons & promotions"}</h2><BadgePercent className="h-5 w-5 text-copper" /></div>
            <form action={saveCouponAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label={es ? "Código" : "Code"}><Input name="code" required placeholder="HOLA5" /></Field>
              <Field label={es ? "Tipo" : "Type"}><Select name="type" defaultValue="percentage"><option value="percentage">{es ? "Porcentaje" : "Percentage"}</option><option value="fixed">{es ? "Importe fijo" : "Fixed amount"}</option><option value="shipping">{es ? "Envío gratis" : "Free shipping"}</option></Select></Field>
              <Field label={es ? "Valor" : "Value"}><Input name="value" type="number" min="0" step="0.01" defaultValue="5" required /></Field>
              <Field label={es ? "Compra mínima (USD)" : "Min purchase (USD)"}><Input name="minPurchase" type="number" min="0" step="0.01" /></Field>
              <Field label={es ? "Desde" : "From"}><Input type="date" name="validFrom" defaultValue={today()} required /></Field>
              <Field label={es ? "Hasta" : "Until"}><Input type="date" name="validTo" defaultValue={monthLater()} required /></Field>
              <Field label={es ? "Usos máximos" : "Max uses"}><Input name="maxUses" type="number" min="0" step="1" /></Field>
              <Field label={es ? "Usos por cliente" : "Uses per customer"}><Input name="maxUsesPerCustomer" type="number" min="0" step="1" /></Field>
              <div className="flex flex-col gap-2 sm:col-span-2"><Checkbox name="firstPurchaseOnly" label={es ? "Solo primera compra" : "First purchase only"} /><Checkbox name="stackable" label={es ? "Acumulable" : "Stackable"} /><Checkbox name="active" label={es ? "Activo" : "Active"} defaultChecked /></div>
              <div className="sm:col-span-2 lg:col-span-4"><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Crear cupón" : "Create coupon"}</button></div>
            </form>

            <div className="mt-5 space-y-2">
              {coupons.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{es ? "No hay cupones todavía." : "No coupons yet."}</p> : coupons.map((coupon) => (
                <div key={coupon.id} className="rounded-2xl border border-ink/8 p-3 dark:border-white/10">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2"><span className="rounded-lg bg-copper/10 px-2 py-1 font-mono text-xs font-bold text-copper">{coupon.code}</span><StatusBadge status={coupon.active ? "ACTIVE" : "DRAFT"} locale={locale} />{announcedId === coupon.id && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">{es ? "En la barra de la tienda" : "Shown in store bar"}</span>}</div>
                    <div className="flex items-center gap-2">
                      <form action={toggleAnnounceCouponAction}><input type="hidden" name="id" value={coupon.id} /><button type="submit" className="text-xs font-semibold text-copper" title={es ? "Muestra el cupón en la barra de arriba de la tienda. Solo uno a la vez, y solo si está activo y vigente." : "Shows the coupon in the store's top bar. One at a time, only while active and valid."}>{announcedId === coupon.id ? (es ? "Quitar de la barra" : "Remove from bar") : (es ? "Anunciar en la barra" : "Show in bar")}</button></form>
                      <form action={toggleCouponAction}><input type="hidden" name="id" value={coupon.id} /><button type="submit" className="text-xs font-semibold text-copper">{coupon.active ? (es ? "Desactivar" : "Disable") : (es ? "Activar" : "Enable")}</button></form>
                      <form action={deleteCouponAction}><input type="hidden" name="id" value={coupon.id} /><button type="submit" className="text-xs font-semibold text-red-600">{es ? "Borrar" : "Delete"}</button></form>
                    </div>
                  </div>
                  <p className="mt-1 text-xs text-muted dark:text-white/50">{coupon.type === "percentage" ? `${Number(coupon.value)}%` : coupon.type === "shipping" ? (es ? "Envío gratis" : "Free shipping") : formatPrice(Number(coupon.value))} · {dateLabel(coupon.validFrom)} → {dateLabel(coupon.validTo)} · {coupon._count.redemptions} {es ? "usos" : "uses"}{coupon.minPurchaseUsd ? ` · min. ${formatPrice(Number(coupon.minPurchaseUsd))}` : ""}</p>
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs font-semibold text-copper">{es ? "Editar cupón" : "Edit coupon"}</summary>
                    <form action={saveCouponAction} className="mt-2 grid gap-2 sm:grid-cols-2">
                      <input type="hidden" name="id" value={coupon.id} />
                      <Field label={es ? "Código" : "Code"}><Input name="code" defaultValue={coupon.code} required /></Field>
                      <Field label={es ? "Tipo" : "Type"}><Select name="type" defaultValue={coupon.type}><option value="percentage">percentage</option><option value="fixed">fixed</option><option value="shipping">shipping</option></Select></Field>
                      <Field label={es ? "Valor" : "Value"}><Input name="value" type="number" min="0" step="0.01" defaultValue={Number(coupon.value)} required /></Field>
                      <Field label={es ? "Compra mínima" : "Min purchase"}><Input name="minPurchase" type="number" min="0" step="0.01" defaultValue={coupon.minPurchaseUsd ? Number(coupon.minPurchaseUsd) : ""} /></Field>
                      <Field label={es ? "Desde" : "From"}><Input type="date" name="validFrom" defaultValue={coupon.validFrom.toISOString().slice(0, 10)} required /></Field>
                      <Field label={es ? "Hasta" : "Until"}><Input type="date" name="validTo" defaultValue={coupon.validTo.toISOString().slice(0, 10)} required /></Field>
                      <Field label={es ? "Usos máximos" : "Max uses"}><Input name="maxUses" type="number" min="0" defaultValue={coupon.maxUses ?? ""} /></Field>
                      <Field label={es ? "Usos por cliente" : "Uses per customer"}><Input name="maxUsesPerCustomer" type="number" min="0" defaultValue={coupon.maxUsesPerCustomer ?? ""} /></Field>
                      <div className="flex flex-wrap gap-3 sm:col-span-2"><Checkbox name="firstPurchaseOnly" label={es ? "Solo primera compra" : "First purchase only"} defaultChecked={coupon.firstPurchaseOnly} /><Checkbox name="stackable" label={es ? "Acumulable" : "Stackable"} defaultChecked={coupon.stackable} /><Checkbox name="active" label={es ? "Activo" : "Active"} defaultChecked={coupon.active} /></div>
                      <div className="sm:col-span-2"><button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button></div>
                    </form>
                  </details>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard>
            <div className="mb-1 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Tarjetas regalo y bonos" : "Gift cards & vouchers"}</h2><Gift className="h-5 w-5 text-copper" /></div>
            <p className="mb-4 text-sm text-muted">{es ? "Emítela cuando recibas el pago. El código llega por correo a quien la recibe y se canjea en el carrito, en el campo del cupón. Sirve también como bono de anticipo para decoración." : "Issue it once paid. The code is emailed to the recipient and redeemed in the cart coupon field."}</p>
            <form action={issueGiftCardAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label={es ? "Importe (USD)" : "Amount (USD)"}><Input name="amount" type="number" min="1" step="1" defaultValue="25" required /></Field>
              <Field label={es ? "Correo de quien la recibe" : "Recipient email"}><Input name="recipientEmail" type="email" /></Field>
              <Field label={es ? "De parte de" : "From"}><Input name="from" maxLength={80} /></Field>
              <Field label={es ? "Válida hasta" : "Valid until"}><Input name="expires" type="date" /></Field>
              <div className="sm:col-span-2 lg:col-span-4"><Field label={es ? "Mensaje" : "Message"}><Textarea name="message" rows={2} maxLength={300} /></Field></div>
              <div className="sm:col-span-2 lg:col-span-4"><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Emitir tarjeta" : "Issue card"}</button></div>
            </form>
            <div className="mt-5 space-y-2">
              {giftCards.length === 0 ? <p className="text-sm text-muted">{es ? "No hay tarjetas emitidas." : "No cards issued."}</p> : giftCards.map((card) => (
                <div key={card.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-ink/8 p-3 dark:border-white/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-copper/10 px-2 py-1 font-mono text-xs font-bold text-copper">{card.code}</span>
                    <span className="text-sm">{formatPrice(Number(card.balanceUsd))} / {formatPrice(Number(card.initialBalanceUsd))}</span>
                    <span className="text-xs text-muted">{card.status === "active" ? (es ? "Activa" : "Active") : card.status === "spent" ? (es ? "Gastada" : "Spent") : (es ? "Anulada" : "Cancelled")}{card.recipientEmail ? ` · ${card.recipientEmail}` : ""}{card.expiresAt ? ` · ${es ? "hasta" : "until"} ${dateLabel(card.expiresAt)}` : ""}</span>
                  </div>
                  {card.status === "active" && <form action={cancelGiftCardAction}><input type="hidden" name="id" value={card.id} /><button type="submit" className="text-xs font-semibold text-red-600">{es ? "Anular" : "Cancel"}</button></form>}
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Campañas" : "Campaigns"}</h2><Send className="h-5 w-5 text-copper" /></div>
            <form action={saveCampaignAction} className="grid gap-3 sm:grid-cols-2">
              <Field label={es ? "Nombre" : "Name"}><Input name="name" required /></Field>
              <Field label={es ? "Asunto" : "Subject"}><Input name="subject" required /></Field>
              <Field label={es ? "Segmento" : "Segment"}><Select name="segmentId" defaultValue=""><option value="">{es ? "Todos" : "All"}</option>{segments.map((segment) => <option key={segment.id} value={segment.id}>{segment.name}</option>)}</Select></Field>
              <Field label={es ? "Programada" : "Scheduled"}><Input type="date" name="scheduledAt" /></Field>
              <Field label={es ? "Vista previa" : "Preview"} className="sm:col-span-2"><Input name="preview" /></Field>
              <div className="sm:col-span-2"><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Crear campaña" : "Create campaign"}</button></div>
            </form>
            <div className="mt-5 divide-y divide-ink/5 dark:divide-white/5">
              {campaigns.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{es ? "Sin campañas." : "No campaigns."}</p> : campaigns.map((campaign) => (
                <div key={campaign.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div><p className="text-sm font-semibold">{campaign.name}</p><p className="text-xs text-muted dark:text-white/50">{campaign.subject} · {campaign.segment?.name ?? (es ? "Todos" : "All")} · {dateLabel(campaign.scheduledAt)}</p></div>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={campaign.status === "sent" ? "DELIVERED" : campaign.status === "scheduled" ? "PENDING" : "DRAFT"} locale={locale} />
                    <form action={updateCampaignStatusAction} className="flex items-center gap-1"><input type="hidden" name="id" value={campaign.id} /><Select name="status" defaultValue={campaign.status} className="h-8 w-28 text-xs"><option value="draft">draft</option><option value="scheduled">scheduled</option><option value="sent">sent</option><option value="paused">paused</option></Select><button type="submit" className="text-xs font-semibold text-copper">{es ? "Cambiar" : "Set"}</button></form>
                    <form action={deleteCampaignAction}><input type="hidden" name="id" value={campaign.id} /><button type="submit" className="text-xs font-semibold text-red-600">{es ? "Borrar" : "Delete"}</button></form>
                  </div>
                  <details className="mt-2 w-full">
                    <summary className="cursor-pointer text-xs font-semibold text-copper">{es ? "Editar campaña" : "Edit campaign"}</summary>
                    <form action={updateCampaignAction} className="mt-2 grid gap-2 sm:grid-cols-2">
                      <input type="hidden" name="id" value={campaign.id} />
                      <Field label={es ? "Nombre" : "Name"}><Input name="name" defaultValue={campaign.name} required /></Field>
                      <Field label={es ? "Asunto" : "Subject"}><Input name="subject" defaultValue={campaign.subject} required /></Field>
                      <Field label={es ? "Segmento" : "Segment"}><Select name="segmentId" defaultValue={campaign.segmentId ?? ""}><option value="">{es ? "Todos" : "All"}</option>{segments.map((segment) => <option key={segment.id} value={segment.id}>{segment.name}</option>)}</Select></Field>
                      <Field label={es ? "Programada" : "Scheduled"}><Input type="date" name="scheduledAt" defaultValue={campaign.scheduledAt ? campaign.scheduledAt.toISOString().slice(0, 10) : ""} /></Field>
                      <Field label={es ? "Vista previa" : "Preview"} className="sm:col-span-2"><Input name="preview" defaultValue={campaign.preview ?? ""} /></Field>
                      <Field label={es ? "Estado" : "Status"}><Select name="status" defaultValue={campaign.status}><option value="draft">draft</option><option value="scheduled">scheduled</option><option value="sent">sent</option><option value="paused">paused</option></Select></Field>
                      <div className="sm:col-span-2"><button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button></div>
                    </form>
                  </details>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Reseñas" : "Reviews"}</h2><Star className="h-5 w-5 text-copper" /></div>
            {reviews.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{es ? "Sin reseñas." : "No reviews."}</p> : (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <div key={review.id} className="rounded-2xl border border-ink/8 p-3 dark:border-white/10">
                    <div className="flex items-start justify-between gap-2"><div><p className="text-sm font-semibold">{review.customer?.name ?? review.product?.nameEs ?? (es ? "Cliente" : "Customer")}</p><p className="text-xs text-muted dark:text-white/50">{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)} · {dateLabel(review.createdAt)}</p></div><StatusBadge status={review.status === "approved" ? "ACTIVE" : review.status === "rejected" ? "CANCELLED" : "PENDING"} locale={locale} /></div>
                    <p className="mt-2 text-xs leading-5 text-ink/70 dark:text-white/60">{review.body}</p>
                    {review.status === "pending" && (
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        <form action={moderateReviewAction} className="flex items-center gap-2"><input type="hidden" name="id" value={review.id} /><input type="hidden" name="status" value="approved" /><Checkbox name="featured" label={es ? "Destacar" : "Feature"} /><button type="submit" className="text-xs font-semibold text-emerald-700">{es ? "Aprobar" : "Approve"}</button></form>
                        <form action={moderateReviewAction}><input type="hidden" name="id" value={review.id} /><input type="hidden" name="status" value="rejected" /><button type="submit" className="text-xs font-semibold text-red-600">{es ? "Rechazar" : "Reject"}</button></form>
                      </div>
                    )}
                    <form action={deleteReviewAction} className="mt-2"><input type="hidden" name="id" value={review.id} /><button type="submit" className="text-xs font-semibold text-red-600">{es ? "Eliminar reseña" : "Delete review"}</button></form>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Segmentos" : "Segments"}</h2><Users className="h-5 w-5 text-copper" /></div>
            <form action={saveSegmentAction} className="space-y-2">
              <Field label={es ? "Nombre" : "Name"}><Input name="name" required placeholder={es ? "Clientes frecuentes" : "Frequent customers"} /></Field>
              <Field label={es ? "Regla" : "Rule"}><Input name="rules" placeholder={es ? "3+ pedidos, consentimiento email…" : "3+ orders, email consent…"} /></Field>
              <button type="submit" className={buttonGhostClass}><Plus className="h-3.5 w-3.5" /> {es ? "Crear segmento" : "Create segment"}</button>
            </form>
            <div className="mt-4 divide-y divide-ink/5 text-sm dark:divide-white/5">
              {segments.map((segment) => <div key={segment.id} className="py-2"><div className="flex items-center justify-between gap-2"><span>{segment.name}</span><span className="text-xs text-muted">{segment._count.campaigns} {es ? "campañas" : "campaigns"}</span></div><details className="mt-1"><summary className="cursor-pointer text-xs font-semibold text-copper">{es ? "Editar" : "Edit"}</summary><form action={updateSegmentAction} className="mt-2 space-y-2"><input type="hidden" name="id" value={segment.id} /><Field label={es ? "Nombre" : "Name"}><Input name="name" defaultValue={segment.name} required /></Field><Field label={es ? "Regla" : "Rule"}><Input name="rules" defaultValue={typeof segment.rules === "object" && segment.rules && "note" in segment.rules ? String((segment.rules as { note?: string }).note ?? "") : ""} /></Field><button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button></form><form action={deleteSegmentAction} className="mt-1"><input type="hidden" name="id" value={segment.id} /><button type="submit" className="text-xs font-semibold text-red-600">{es ? "Eliminar segmento" : "Delete segment"}</button></form></details></div>)}
            </div>
          </AdminCard>

          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Suscriptores" : "Subscribers"}</h2><Mail className="h-5 w-5 text-copper" /></div>
            <form action={saveSubscriberAction} className="space-y-2">
              <Field label={es ? "Email" : "Email"}><Input name="email" type="email" required /></Field>
              <Field label={es ? "Nombre" : "Name"}><Input name="name" /></Field>
              <button type="submit" className={buttonGhostClass}><Plus className="h-3.5 w-3.5" /> {es ? "Añadir" : "Add"}</button>
            </form>
            <div className="mt-4 max-h-56 space-y-1 overflow-y-auto text-xs">
              {subscribers.length === 0 ? <p className="text-muted">{es ? "Sin suscriptores." : "No subscribers."}</p> : subscribers.map((subscriber) => <div key={subscriber.id} className="py-1"><div className="flex justify-between gap-2"><span className="truncate">{subscriber.email}</span><StatusBadge status={subscriber.status === "pending" ? "PENDING_SUBSCRIBER" : subscriber.status} locale={locale} /></div><details><summary className="cursor-pointer text-xs font-semibold text-copper">{es ? "Editar" : "Edit"}</summary><form action={updateSubscriberAction} className="mt-2 space-y-2"><input type="hidden" name="id" value={subscriber.id} /><Field label="Email"><Input name="email" type="email" defaultValue={subscriber.email} required /></Field><Field label={es ? "Nombre" : "Name"}><Input name="name" defaultValue={subscriber.name ?? ""} /></Field><Field label={es ? "Estado" : "Status"}><Select name="status" defaultValue={subscriber.status}><option value="active">{statusLabel("active", locale)}</option><option value="pending">{statusLabel("pending", locale)}</option><option value="unsubscribed">{statusLabel("unsubscribed", locale)}</option><option value="bounced">{statusLabel("bounced", locale)}</option></Select></Field><button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button></form><form action={deleteSubscriberAction} className="mt-1"><input type="hidden" name="id" value={subscriber.id} /><button type="submit" className="text-xs font-semibold text-red-600">{es ? "Eliminar" : "Delete"}</button></form></details></div>)}
            </div>
          </AdminCard>

          <AdminCard>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Fidelización" : "Loyalty"}</h2><Star className="h-4 w-4 text-copper" /></div>
            {loyalty.length === 0 ? <p className="text-xs text-muted dark:text-white/50">{es ? "Sin cuentas de puntos." : "No loyalty accounts."}</p> : (
              <div className="divide-y divide-ink/5 text-xs dark:divide-white/5">
                {loyalty.map((account) => <div key={account.id} className="flex justify-between py-2"><span>{account.customer.name}</span><span className="font-semibold text-copper">{account.points} pts · {account.tier}</span></div>)}
              </div>
            )}
            <Link href="/admin/clientes" className="mt-3 inline-flex text-xs font-semibold text-copper">{es ? "Ver clientes" : "View customers"} →</Link>
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}
