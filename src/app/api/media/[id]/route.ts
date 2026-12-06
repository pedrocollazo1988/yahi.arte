import { prisma } from "@/lib/prisma";
import { getAuth } from "@/lib/auth";
import { getCustomer } from "@/lib/customer-auth";
import { hasPermission } from "@/lib/permissions";

type Params = Promise<{ id: string }>;

export async function GET(request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const asset = await prisma.mediaAsset.findUnique({
    where: { id },
    select: { filename: true, contentType: true, size: true, data: true, kind: true }
  });
  if (!asset) return new Response("No encontrado", { status: 404 });

  let privateAsset = false;
  if (asset.kind === "proof") {
    const proof = await prisma.paymentProof.findFirst({
      where: { fileUrl: `/api/media/${id}` },
      include: { order: true }
    });
    const customer = await getCustomer();
    const admin = await getAuth();
    const owns = Boolean(customer && proof?.order && (
      (proof.order.customerId && proof.order.customerId === customer.account.customerId) ||
      (proof.order.buyerEmail && proof.order.buyerEmail.toLowerCase() === customer.account.email.toLowerCase())
    ));
    const manages = Boolean(admin && hasPermission(admin, "orders.view"));
    if (!proof || (!owns && !manages)) return new Response("No autorizado", { status: 401 });
    privateAsset = true;
  }

  const headers = new Headers({
    "Content-Type": asset.contentType,
    "Cache-Control": privateAsset ? "private, no-store, max-age=0" : "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
    "Content-Disposition": `inline; filename="${asset.filename.replace(/"/g, "")}"`,
    "X-Robots-Tag": privateAsset ? "noindex, nofollow" : "index, follow"
  });

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match) {
      const start = match[1] ? Number(match[1]) : 0;
      const end = match[2] ? Math.min(Number(match[2]), asset.size - 1) : asset.size - 1;
      if (start >= 0 && start <= end && start < asset.size) {
        const chunk = Buffer.from(asset.data).subarray(start, end + 1);
        headers.set("Content-Range", `bytes ${start}-${end}/${asset.size}`);
        headers.set("Content-Length", String(chunk.length));
        return new Response(chunk, { status: 206, headers });
      }
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${asset.size}` } });
    }
  }

  headers.set("Content-Length", String(asset.size));
  return new Response(Buffer.from(asset.data), { headers });
}
