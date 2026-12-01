import { prisma } from "@/lib/prisma";

type Params = Promise<{ id: string }>;

export async function GET(request: Request, { params }: { params: Params }) {
  const { id } = await params;
  const asset = await prisma.mediaAsset.findUnique({
    where: { id },
    select: { filename: true, contentType: true, size: true, data: true }
  });
  if (!asset) return new Response("No encontrado", { status: 404 });

  const headers = new Headers({
    "Content-Type": asset.contentType,
    "Cache-Control": "public, max-age=31536000, immutable",
    "Accept-Ranges": "bytes",
    "Content-Disposition": `inline; filename="${asset.filename.replace(/"/g, "")}"`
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
