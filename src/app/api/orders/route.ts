import { NextResponse } from "next/server";
import { isEmail } from "@/lib/server-store";
import { getCustomer } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { ensureCustomerForAccount } from "@/lib/customer-profile";
import { sendEmail } from "@/lib/email";
import { brandEmail } from "@/lib/email-template";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const orders = await prisma.order.findMany({
    where: {
      OR: [
        ...(customer.account.customerId ? [{ customerId: customer.account.customerId }] : []),
        { buyerEmail: { equals: customer.account.email, mode: "insensitive" } }
      ]
    },
    include: { items: true },
    orderBy: { createdAt: "desc" },
    take: 50
  });
  return NextResponse.json({ orders });
}

const orderType = (value: unknown) => value === "forGift" ? "GIFT" : value === "fromAbroad" ? "ABROAD" : "SELF";

export async function POST(request: Request) {
  const customer = await getCustomer();
  if (!customer) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const body = await request.json();
    if (!body?.id || !body?.customer || !body?.phone || !body?.address || !isEmail(body?.email) || !Array.isArray(body?.items) || body.items.length === 0) {
      return NextResponse.json({ error: "invalid_order" }, { status: 400 });
    }

    const customerRecord = await ensureCustomerForAccount(customer.account);
    const items = body.items.map((item: { name?: unknown; qty?: unknown; price?: unknown }) => ({
      name: String(item.name ?? "").slice(0, 180),
      quantity: Math.max(1, Math.trunc(Number(item.qty) || 1)),
      unitPriceUsd: Math.max(0, Number(item.price) || 0)
    })).filter((item: { name: string }) => item.name);

    if (items.length === 0) return NextResponse.json({ error: "invalid_order" }, { status: 400 });

    const deliveryDate = body.date ? new Date(`${body.date}T12:00:00`) : null;
    const order = await prisma.order.create({
      data: {
        code: String(body.id).slice(0, 40),
        customerId: customerRecord.id,
        buyerName: String(body.customer).slice(0, 120),
        buyerEmail: customer.account.email,
        buyerPhone: String(body.phone).slice(0, 40),
        recipientName: body.recipientName ? String(body.recipientName).slice(0, 120) : null,
        recipientPhone: body.recipientPhone ? String(body.recipientPhone).slice(0, 40) : null,
        address: String(body.address).slice(0, 300),
        deliveryDate: deliveryDate && !Number.isNaN(deliveryDate.getTime()) ? deliveryDate : null,
        orderType: orderType(body.orderType),
        channel: "WEB",
        status: "PENDING",
        paymentStatus: "PENDING",
        subtotalUsd: Math.max(0, Number(body.subtotal) || 0),
        shippingUsd: Math.max(0, Number(body.shipping) || 0),
        totalUsd: Math.max(0, Number(body.total) || 0),
        notesCustomer: [body.notes ? String(body.notes) : "", body.payment ? `Pago: ${String(body.payment)}` : ""].filter(Boolean).join(" · ").slice(0, 1000) || null,
        items: { create: items }
      },
      include: { items: true }
    });

    const content = brandEmail({
      locale: body.locale === "en" ? "en" : "es",
      title: "Recibimos tu pedido",
      intro: `Gracias por comprar en Yahi@rte. Tu pedido ${order.code} quedó registrado y nuestro equipo lo confirmará en menos de 24 horas laborables.`,
      note: `Total: ${formatPrice(Number(order.totalUsd))} · Entrega: ${body.address}`
    });
    await sendEmail({
      to: customer.account.email,
      subject: `Pedido ${order.code} recibido · Yahi@rte`,
      html: content.html,
      text: content.text
    }).catch((error) => console.error("[orders] No se pudo enviar la confirmación.", error));

    return NextResponse.json({ ok: true, order }, { status: 201 });
  } catch (error) {
    console.error("[orders] No se pudo crear el pedido.", error);
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
}
