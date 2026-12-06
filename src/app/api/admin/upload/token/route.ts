import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";

type MediaKind = "image" | "video" | "model";

const rules: Record<MediaKind, { types: string[]; maxMb: number }> = {
  image: { types: ["image/jpeg", "image/png", "image/webp", "image/avif"], maxMb: 10 },
  video: { types: ["video/mp4", "video/webm"], maxMb: 150 },
  model: { types: ["model/gltf-binary", "model/gltf+json", "model/vnd.usdz+zip", "application/octet-stream"], maxMb: 60 }
};

export async function POST(request: Request) {
  const body = (await request.json()) as HandleUploadBody;

  if (body.type === "blob.generate-client-token") {
    const auth = await getAuth();
    if (!auth) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    if (!hasPermission(auth, "catalog.edit") && !hasPermission(auth, "content.edit")) return NextResponse.json({ error: "Sin permiso" }, { status: 403 });
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Falta BLOB_READ_WRITE_TOKEN en el entorno." }, { status: 503 });
  }

  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname, clientPayload) => {
        if (!pathname.startsWith("productos/")) throw new Error("Ruta de archivo no permitida.");
        const payload = JSON.parse(clientPayload ?? "{}") as { kind?: string };
        const kind = (payload.kind ?? "image") as MediaKind;
        const rule = rules[kind];
        if (!rule) throw new Error("Tipo de archivo no permitido.");
        return {
          allowedContentTypes: rule.types,
          maximumSizeInBytes: rule.maxMb * 1024 * 1024,
          addRandomSuffix: true,
          cacheControlMaxAge: 60 * 60 * 24 * 30
        };
      }
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "No se pudo preparar la subida." }, { status: 400 });
  }
}
