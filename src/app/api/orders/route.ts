import { chargeGiftCard } from "@/lib/gift-cards";
import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { ensureCustomerForAccount } from "@/lib/customer-profile";
import { sendEmail } from "@/lib/email";
import { brandEmail } from "@/lib/email-template";
import { formatPrice } from "@/lib/utils";
import { computeQuote } from "@/lib/checkout";
import { productIdsBySlug } from "@/lib/pricing";
import { nextOrderNumber } from "@/lib/order-number";
import { requiredDepositPercent } from "@/lib/store-options";
import { checkoutSchema, cleanIdCard, cleanPhone, issuesToErrors } from "@/lib/validation";
import { rateLimit } from "@/lib/rate-limit";
import { getBusiness } from "@/lib/business";
import { site } from "@/lib/site";
import { notifyStaff } from "@/lib/staff-notify";
import { createOrderTicketPdf } from "@/lib/order-ticket";
import { createTicketToken } from "@/lib/ticket-token";
import type { EmailAttachment } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: {
      OR: [
        ...(customer.account.customerId ? [{ customerId: customer.account.customerId }] : []),
        { buyerEmail: { equals: customer.account.email } }
      ]
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  return NextResponse.json({ orders });
}

const orderType = (value: unknown) => value === "forGift" ? "GIFT" : value === "fromAbroad" ? "ABROAD" : "SELF";

const PAYMENT_FALLBACK = ["transfermovil", "enzona", "zelle", "cash", "cash_store", "tropipay"];

// Pedido desde la web, con o sin cuenta (compra como invitado). El servidor calcula precios,
// cupón y envío, valida los datos y asigna el número consecutivo del año.
export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!rateLimit(`orders:${ip}`, 8, 10 * 60_000).ok) {
    return NextResponse.json({ error: "rate_limited", message: "Has hecho muchos pedidos seguidos. Espera unos minutos e inténtalo de nuevo." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const locale = body.locale === "en" ? "en" : "es";
  const customer = await getCustomer();
  const email = String(customer?.account.email ?? body.email ?? "").trim().toLowerCase();

  try {
    const quote = await computeQuote({
      items: Array.isArray(body.items) ? body.items : [],
      coupon: typeof body.coupon === "string" ? body.coupon : undefined,
      email,
      fulfillment: body.fulfillment === "pickup" ? "pickup" : "delivery",
      zoneId: typeof body.zoneId === "string" ? body.zoneId : undefined,
      locale
    });

    if (quote.lines.length === 0) {
      return NextResponse.json({ error: "empty_cart", message: locale === "es" ? "Tu carrito está vacío o los productos ya no están disponibles." : "Your cart is empty or the products are no longer available.", issues: quote.issues }, { status: 409 });
    }
    if (quote.issues.length > 0) {
      return NextResponse.json({ error: "cart_changed", message: locale === "es" ? "Algunos productos cambiaron de existencias. Revisa el carrito antes de confirmar." : "Some products changed stock. Check your cart before confirming.", issues: quote.issues, quote }, { status: 409 });
    }
    if (quote.belowMinimum && quote.zone) {
      return NextResponse.json({ error: "min_order", errors: { zoneId: locale === "es" ? `El pedido mínimo para esta zona es ${formatPrice(quote.zone.minOrder)}.` : `Minimum order for this area is ${formatPrice(quote.zone.minOrder)}.` } }, { status: 400 });
    }

    const parsed = checkoutSchema(locale, { earliest: quote.earliest, blocked: quote.delivery.blocked, requireSlot: quote.delivery.slots.length > 0 }).safeParse({
      name: String(body.name ?? ""),
      email,
      phone: String(body.phone ?? ""),
      idCard: String(body.idCard ?? ""),
      deposit: body.deposit === true,
      fulfillment: quote.fulfillment,
      zoneId: quote.zone?.id,
      address: body.address ?? undefined,
      date: String(body.date ?? ""),
      slot: body.slot ? String(body.slot) : undefined,
      orderType: ["forMe", "forGift", "fromAbroad"].includes(String(body.orderType)) ? body.orderType : "forMe",
      recipientName: body.recipientName || undefined,
      recipientPhone: body.recipientPhone || undefined,
      cardMessage: body.cardMessage || undefined,
      notes: body.notes || undefined,
      payment: String(body.payment ?? ""),
      terms: body.terms === true
    });
    if (!parsed.success) return NextResponse.json({ error: "invalid", errors: issuesToErrors(parsed.error) }, { status: 400 });
    const data = parsed.data;

    const methods = await prisma.paymentMethod.findMany({ where: { active: true } });
    // Solo los métodos activos en el panel. La lista fija solo vale si la tabla está vacía (base recién creada).
    const allowed = methods.length ? methods.map((method) => method.key) : (await prisma.paymentMethod.count()) === 0 ? PAYMENT_FALLBACK : [];
    if (!allowed.includes(data.payment)) {
      return NextResponse.json({ error: "invalid", errors: { payment: locale === "es" ? "Ese método de pago no está disponible." : "That payment method is not available." } }, { status: 400 });
    }
    if ((data.payment === "cash" && data.fulfillment === "pickup") || (data.payment === "cash_store" && data.fulfillment === "delivery")) {
      return NextResponse.json({ error: "invalid", errors: { payment: locale === "es" ? "Ese método de pago no sirve para la forma de entrega elegida." : "That payment method does not match the delivery option." } }, { status: 400 });
    }
    const method = methods.find((item) => item.key === data.payment);
    const slot = quote.delivery.slots.find((item) => item.id === data.slot);
    const zone = quote.zone;
    const pickup = quote.delivery.pickup;

    const ids = await productIdsBySlug(quote.lines.filter((line) => line.kind === "product").map((line) => line.slug));
    const linkedCustomer = customer ? await ensureCustomerForAccount(customer.account) : null;
    const accessToken = randomBytes(24).toString("base64url");
    const depositPercent = await requiredDepositPercent();
    const depositUsd = depositPercent ? Math.round(quote.total * depositPercent) / 100 : 0;

    const zoneRow = zone ? await prisma.zone.findUnique({ where: { id: zone.id }, select: { provinceId: true, municipalityId: true } }) : null;
    const address = data.fulfillment === "pickup"
      ? `${locale === "es" ? "Recogida en el local" : "Store pickup"}: ${pickup?.name ?? site.name} · ${pickup?.address ?? site.address}`
      : `${data.address} · ${zone?.municipality ?? ""}, ${zone?.province ?? ""}`;

    const order = await prisma.$transaction(async (tx) => {
      const customerRow = linkedCustomer ?? (await tx.customer.findFirst({ where: { email, deletedAt: null }, orderBy: { createdAt: "asc" } }))
        ?? (await tx.customer.create({ data: { name: data.name, email, phone: cleanPhone(data.phone), source: "guest" } }));
      const numero = await nextOrderNumber(tx);
      const created = await tx.order.create({
        data: {
          code: numero.code,
          year: numero.year,
          seq: numero.seq,
          accessToken,
          customerId: customerRow.id,
          buyerName: data.name,
          buyerEmail: email,
          buyerPhone: cleanPhone(data.phone),
          buyerIdCard: cleanIdCard(data.idCard),
          depositPercent,
          depositUsd,
          recipientName: data.recipientName || null,
          recipientPhone: data.recipientPhone ? cleanPhone(data.recipientPhone) : null,
          address,
          provinceId: zoneRow?.provinceId ?? null,
          municipalityId: zoneRow?.municipalityId ?? null,
          deliveryDate: new Date(`${data.date}T12:00:00-05:00`),
          slotId: slot?.id ?? null,
          timeSlot: slot ? `${slot.name} (${slot.start}–${slot.end})` : null,
          fulfillment: data.fulfillment,
          orderType: orderType(data.orderType),
          channel: "WEB",
          status: "PENDING",
          paymentStatus: "PENDING",
          subtotalUsd: quote.subtotal,
          discountUsd: quote.discount,
          shippingUsd: quote.shipping,
          totalUsd: quote.total,
          couponCode: quote.coupon?.ok ? quote.coupon.code : null,
          notesCustomer: [
            data.notes,
            data.cardMessage ? `Dedicatoria: ${data.cardMessage}` : "",
            `Pago: ${method ? method.nameEs : data.payment}`,
            depositPercent ? `Anticipo ${depositPercent} %: ${formatPrice(depositUsd)} (resto ${formatPrice(quote.total - depositUsd)})` : ""
          ].filter(Boolean).join(" · ").slice(0, 1000) || null,
          items: {
            create: quote.lines.map((line) => ({
              productId: line.kind === "product" ? ids.get(line.slug)?.id ?? null : null,
              name: line.note ? `${line.name} (${line.note})`.slice(0, 380) : line.name,
              quantity: line.qty,
              unitPriceUsd: line.unitPrice,
              costUsd: line.kind === "product" ? ids.get(line.slug)?.costUsd ?? 0 : 0
            }))
          }
        }
      });
      await tx.orderStatusHistory.create({ data: { orderId: created.id, toStatus: "PENDING", note: customer ? "Pedido web con cuenta" : "Pedido web como invitado" } });
      if (method) await tx.payment.create({ data: { orderId: created.id, methodId: method.id, amountUsd: quote.total, status: "PENDING" } });
      if (quote.coupon?.ok && quote.coupon.type === "giftcard") {
        if (!(await chargeGiftCard(tx, quote.coupon.code, quote.discount, created.id))) throw new Error("GIFT_CARD_SPENT");
      } else if (quote.coupon?.ok) {
        const coupon = await tx.coupon.findUnique({ where: { code: quote.coupon.code } });
        if (coupon) await tx.couponRedemption.create({ data: { couponId: coupon.id, orderId: created.id, customerId: customerRow.id, amountUsd: quote.discount } });
      }
      await tx.customer.update({ where: { id: customerRow.id }, data: { lastOrderAt: new Date() } });
      return created;
    });

    if (typeof body.cartToken === "string") await prisma.guestCart.deleteMany({ where: { token: body.cartToken } }).catch(() => undefined);

    const orderUrl = `${site.url}/${locale}/pedido/${accessToken}`;
    const lines = quote.lines.map((line) => `${line.qty}× ${line.name} — ${formatPrice(line.total)}`).join("\n");
    const when = `${data.date}${slot ? ` · ${slot.start}–${slot.end}` : ""}`;
    const deliveryText = data.fulfillment === "pickup"
      ? (locale === "es" ? `Recogida en el local (${pickup?.address ?? site.address}) el ${when}` : `Pickup at the store (${pickup?.address ?? site.address}) on ${when}`)
      : (locale === "es" ? `Envío a ${address} el ${when}` : `Delivery to ${address} on ${when}`);

    const content = brandEmail({
      locale,
      title: locale === "es" ? "Recibimos tu pedido" : "We received your order",
      intro: locale === "es"
        ? `Gracias por comprar en Yahi@rte. Tu pedido ${order.code} quedó registrado y lo confirmaremos en menos de 24 horas laborables.`
        : `Thank you for shopping at Yahi@rte. Your order ${order.code} is registered and we will confirm it within 24 business hours.`,
      code: order.code,
      action: { label: locale === "es" ? "Ver mi pedido" : "View my order", href: orderUrl },
      note: `${lines}\n\nTotal: ${formatPrice(quote.total)}\n${deliveryText}`
    });
    await sendEmail({ to: email, subject: `${locale === "es" ? "Pedido" : "Order"} ${order.code} · Yahi@rte`, html: content.html, text: content.text })
      .catch((error) => console.error("[orders] No se pudo enviar la confirmación.", error));

    const business = await getBusiness();
    const aviso = brandEmail({
      locale: "es",
      title: `Nuevo pedido ${order.code}`,
      intro: `${data.name} (${email}, ${cleanPhone(data.phone)}) hizo un pedido ${customer ? "con su cuenta" : "como invitado"} por ${formatPrice(quote.total)}.`,
      action: { label: "Abrir en el panel", href: `${site.url}/admin/pedidos/${order.id}` },
      note: `${lines}\n\n${deliveryText}\nPago: ${method?.nameEs ?? data.payment}${data.recipientName ? `\nDestinatario: ${data.recipientName} ${data.recipientPhone ?? ""}` : ""}${data.cardMessage ? `\nDedicatoria: ${data.cardMessage}` : ""}${data.notes ? `\nNotas: ${data.notes}` : ""}`
    });
    // Pedro (13 dic 2026): el aviso al dueño lleva el ticket en PDF (por ahora por correo; WhatsApp no es viable en Cuba).
    const ticket = await ownerTicket(order.id, business);
    await sendEmail({ to: business.email, subject: `Nuevo pedido ${order.code} · ${formatPrice(quote.total)}`, html: aviso.html, text: aviso.text, replyTo: email, attachments: ticket ? [ticket] : undefined })
      .catch((error) => console.error("[orders] No se pudo avisar al negocio.", error));

    await notifyStaff({ title: `Nuevo pedido ${order.code}`, body: `${data.name} · ${formatPrice(quote.total)}`, href: `/admin/pedidos/${order.id}`, type: "order", roles: ["SALES"] });

    return NextResponse.json({ ok: true, id: order.id, code: order.code, token: accessToken, total: quote.total, guest: !customer }, { status: 201 });
  } catch (error) {
    console.error("[orders] No se pudo crear el pedido.", error);
    return NextResponse.json({ error: "server_error", message: locale === "es" ? "No pudimos registrar el pedido. Inténtalo de nuevo o escríbenos por WhatsApp." : "We could not register the order. Try again or message us on WhatsApp." }, { status: 500 });
  }
}

async function ownerTicket(orderId: string, business: Awaited<ReturnType<typeof getBusiness>>): Promise<EmailAttachment | null> {
  try {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true, customer: true, province: true, municipality: true, slot: true, payments: { include: { method: true }, orderBy: { createdAt: "desc" } } }
    });
    if (!order) return null;
    const token = createTicketToken(order.id, "es", 30);
    const pdf = await createOrderTicketPdf({ order, locale: "es", verificationUrl: `${site.url}/api/tickets/${encodeURIComponent(token)}`, business });
    return { filename: `ticket-${order.code.replace(/[^a-zA-Z0-9_-]+/g, "-")}.pdf`, content: Buffer.from(pdf).toString("base64"), contentType: "application/pdf", encoding: "base64" };
  } catch (error) {
    console.error("[orders] No se pudo generar el ticket para el aviso.", error);
    return null;
  }
}
