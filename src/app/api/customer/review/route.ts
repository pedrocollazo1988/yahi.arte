import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCustomer } from "@/lib/customer-auth";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

// Valoración de un pedido entregado, solo desde la cuenta del cliente que lo compró.
// Queda pendiente hasta que el equipo la apruebe en Panel → Contenido → Testimonios;
// al aprobarla se publica como testimonio y como reseña de cada producto del pedido.
const schema = z.object({
  orderId: z.string().min(1).max(64),
  rating: z.number().int().min(1).max(5),
  quote: z.string().trim().min(10).max(1000)
});

const publicName = (name: string) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? "Cliente";
  return `${parts[0]} ${parts[1].charAt(0).toUpperCase()}.`;
};

export async function POST(request: Request) {
  const auth = await getCustomer();
  if (!auth) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (!rateLimit(`review:${auth.account.id}`, 10, 60 * 60 * 1000).ok) return NextResponse.json({ error: "rate" }, { status: 429 });
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { orderId, rating, quote } = parsed.data;

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: { select: { productId: true } } } });
  const email = auth.account.email.toLowerCase();
  const owns = order && ((auth.account.customerId && order.customerId === auth.account.customerId) || order.buyerEmail?.toLowerCase() === email);
  if (!order || !owns) return NextResponse.json({ error: "not-found" }, { status: 404 });
  if (order.status !== "DELIVERED") return NextResponse.json({ error: "not-delivered" }, { status: 409 });

  let customerId = auth.account.customerId ?? order.customerId;
  if (!customerId) {
    const created = await prisma.customer.create({ data: { name: auth.account.name || order.buyerName, email: auth.account.email, phone: auth.account.phone || order.buyerPhone || "", source: "cuenta" } });
    await prisma.customerAccount.update({ where: { id: auth.account.id }, data: { customerId: created.id } });
    customerId = created.id;
  }

  const already = await prisma.testimonial.findFirst({ where: { customerId, event: order.code } });
  if (already) return NextResponse.json({ error: "duplicate" }, { status: 409 });

  await prisma.$transaction([
    prisma.testimonial.create({ data: { customerId, name: publicName(auth.account.name || order.buyerName), event: order.code, quote, rating, status: "pending" } }),
    ...[...new Set(order.items.map((item) => item.productId).filter((id): id is string => Boolean(id)))].map((productId) =>
      prisma.review.create({ data: { productId, customerId: customerId!, orderId: order.id, rating, body: quote, status: "pending" } })
    )
  ]);
  return NextResponse.json({ ok: true });
}
