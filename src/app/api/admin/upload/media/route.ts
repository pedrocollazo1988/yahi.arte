import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

type MediaKind = "image" | "video" | "model";

const MAX_BYTES = 3.5 * 1024 * 1024;

const extensions: Record<MediaKind, Record<string, string>> = {
  image: {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
    avif: "image/avif"
  },
  video: {
    mp4: "video/mp4",
    webm: "video/webm"
  },
  model: {
    glb: "model/gltf-binary",
    gltf: "model/gltf+json",
    usdz: "model/vnd.usdz+zip"
  }
};

function startsWith(buffer: Buffer, bytes: number[]) {
  return bytes.every((byte, index) => buffer[index] === byte);
}

function signatureMatches(buffer: Buffer, contentType: string) {
  switch (contentType) {
    case "image/jpeg":
      return startsWith(buffer, [0xff, 0xd8, 0xff]);
    case "image/png":
      return startsWith(buffer, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/webp":
      return buffer.subarray(0, 4).toString("latin1") === "RIFF" && buffer.subarray(8, 12).toString("latin1") === "WEBP";
    case "image/avif":
      return buffer.subarray(4, 12).toString("latin1").startsWith("ftypavi");
    case "video/mp4":
      return buffer.subarray(4, 8).toString("latin1") === "ftyp";
    case "video/webm":
      return startsWith(buffer, [0x1a, 0x45, 0xdf, 0xa3]);
    case "model/gltf-binary":
      return buffer.subarray(0, 4).toString("latin1") === "glTF";
    case "model/gltf+json":
      return /^\s*\{/.test(buffer.subarray(0, 32).toString("utf8"));
    case "model/vnd.usdz+zip":
      return startsWith(buffer, [0x50, 0x4b]);
    default:
      return false;
  }
}

export async function POST(request: Request) {
  const auth = await getAuth();
  if (!auth) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  if (!hasPermission(auth, "catalog.edit") && !hasPermission(auth, "content.edit")) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });

  const form = await request.formData();
  const file = form.get("file");
  const kind = String(form.get("kind") ?? "image") as MediaKind;
  const rule = extensions[kind];

  if (!(file instanceof File) || !rule) {
    return NextResponse.json({ error: "Archivo o tipo no válido." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "El archivo supera 3,5 MB para el almacenamiento interno." }, { status: 413 });
  }

  const filename = file.name.split(/[\\/]/).pop()?.replace(/[^a-zA-Z0-9._-]+/g, "-") || "archivo";
  const extension = filename.split(".").pop()?.toLowerCase() ?? "";
  const contentType = rule[extension];
  if (!contentType) {
    return NextResponse.json({ error: "Formato de archivo no permitido." }, { status: 400 });
  }

  const data = Buffer.from(await file.arrayBuffer());
  if (!signatureMatches(data, contentType)) {
    return NextResponse.json({ error: "El archivo no coincide con su formato." }, { status: 400 });
  }

  const asset = await prisma.mediaAsset.create({
    data: {
      filename,
      contentType,
      kind,
      size: file.size,
      data
    },
    select: { id: true }
  });

  return NextResponse.json({ url: `/api/media/${asset.id}`, mediaId: asset.id });
}
