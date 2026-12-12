import { prisma } from "@/lib/prisma";
import { readTicketToken } from "@/lib/ticket-token";
import { createOrderTicketPdf } from "@/lib/order-ticket";
import { site } from "@/lib/site";
import { getBusiness } from "@/lib/business";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const payload = readTicketToken(token);
  if (!payload) return new Response("Ticket no válido o vencido.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  let order;
  try {
    order = await prisma.order.findUnique({
      where: { id: payload.orderId },
      include: {
        items: true,
        customer: true,
        province: true,
        municipality: true,
        slot: true,
        payments: { include: { method: true }, orderBy: { createdAt: "desc" } }
      }
    });
  } catch {
    return new Response("Servicio temporalmente no disponible.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  }
  if (!order) return new Response("Pedido no encontrado.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });

  const verificationUrl = `${site.url}/api/tickets/${encodeURIComponent(token)}`;
  const pdf = await createOrderTicketPdf({ order, locale: payload.locale, verificationUrl, business: await getBusiness() });
  const download = new URL(request.url).searchParams.get("download") === "1";
  const filename = `ticket-${order.code.replace(/[^a-zA-Z0-9_-]+/g, "-")}.pdf`;

  return new Response(pdf, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${filename}"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Robots-Tag": "noindex, nofollow"
    }
  });
}
