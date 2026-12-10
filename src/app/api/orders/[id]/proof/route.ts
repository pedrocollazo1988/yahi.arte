import { NextResponse } from "next/server";
import { getCustomer } from "@/lib/customer-auth";
import { getAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const MAX_BYTES = 3.5 * 1024 * 1024;

function startsWith(buffer: Buffer, bytes: number[]) {
  return bytes.every((byte, index) => buffer[index] === byte);
}

function contentTypeFor(filename: string) {
  const extension = filename.split(".").pop()?.toLowerCase() ?? "";
  if (["jpg", "jpeg"].includes(extension)) return "image/jpeg";
  if (extension === "png") return "image/png";
  if (extension === "webp") return "image/webp";
  if (extension === "avif") return "image/avif";
  if (extension === "pdf") return "application/pdf";
  return null;
}

function validSignature(buffer: Buffer, contentType: string) {
  if (contentType === "application/pdf") return buffer.subarray(0, 5).toString("latin1") === "%PDF-";
  if (contentType === "image/jpeg") return startsWith(buffer, [0xff, 0xd8, 0xff]);
  if (contentType === "image/png") return startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (contentType === "image/webp") return buffer.subarray(0, 4).toString("latin1") === "RIFF" && buffer.subarray(8, 12).toString("latin1") === "WEBP";
  if (contentType === "image/avif") return buffer.subarray(4, 12).toString("latin1").startsWith("ftypavi");
  return false;
}

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let order;
  try {
    order = await prisma.order.findUnique({ where: { id } });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
  if (!order) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const customer = await getCustomer();
  const admin = await getAuth();
  const ownsOrder = Boolean(customer && (
    (order.customerId && order.customerId === customer.account.customerId) ||
    (order.buyerEmail && order.buyerEmail.toLowerCase() === customer.account.email.toLowerCase())
  ));
  const canManage = Boolean(admin && hasPermission(admin, "orders.edit"));
  // Compra como invitado: el enlace seguro del pedido (token largo y único) también autoriza.
  const token = new URL(request.url).searchParams.get("t");
  const hasToken = Boolean(token && order.accessToken && token.length >= 20 && token === order.accessToken);
  if (!ownsOrder && !canManage && !hasToken) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "missing_file" }, { status: 400 });
  if (file.size <= 0 || file.size > MAX_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413 });

  const filename = file.name.split(/[\\/]/).pop()?.replace(/[^a-zA-Z0-9._-]+/g, "-") || "comprobante";
  const contentType = contentTypeFor(filename);
  if (!contentType) return NextResponse.json({ error: "invalid_type" }, { status: 400 });

  const data = Buffer.from(await file.arrayBuffer());
  if (!validSignature(data, contentType)) return NextResponse.json({ error: "invalid_file" }, { status: 400 });

  let proof;
  try {
    proof = await prisma.$transaction(async (tx) => {
      const asset = await tx.mediaAsset.create({
        data: { filename, contentType, kind: "proof", size: file.size, data },
        select: { id: true }
      });
      return tx.paymentProof.create({
        data: {
          orderId: order.id,
          fileUrl: `/api/media/${asset.id}`,
          uploadedBy: customer?.account.email ?? admin?.user.email ?? (hasToken ? order.buyerEmail ?? "invitado" : "sistema"),
          status: "pending"
        }
      });
    });
  } catch {
    return NextResponse.json({ error: "upload_failed" }, { status: 500 });
  }

  if (["PENDING", "PENDING_WHATSAPP"].includes(order.status)) {
    await prisma.order.update({ where: { id: order.id }, data: { status: "PAYMENT_REVIEW", paymentStatus: "REVIEW" } });
    await prisma.orderStatusHistory.create({
      data: { orderId: order.id, fromStatus: order.status, toStatus: "PAYMENT_REVIEW", note: "Comprobante de pago recibido", notifyCustomer: true }
    });
  } else {
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "REVIEW" } });
  }

  return NextResponse.json({ ok: true, proof }, { status: 201 });
}
