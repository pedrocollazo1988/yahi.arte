"use client";

import { useState } from "react";
import { upload } from "@vercel/blob/client";
import { Film, ImageIcon, Loader2, Trash2, Upload, Box } from "lucide-react";
import { buttonGhostClass, helpClass } from "@/components/admin/forms";

type MediaKind = "image" | "video" | "model";

const limits: Record<MediaKind, { accept: string; maxMb: number; label: string; hint: string }> = {
  image: {
    accept: "image/jpeg,image/png,image/webp,image/avif",
    maxMb: 10,
    label: "JPG, PNG, WebP o AVIF · máx. 10 MB",
    hint: "WebP/AVIF son los formatos más ligeros. La primera imagen se usa como portada."
  },
  video: {
    accept: "video/mp4,video/webm",
    maxMb: 150,
    label: "MP4 (H.264) o WebM · máx. 150 MB",
    hint: "Usa MP4 H.264 con audio AAC para la máxima compatibilidad."
  },
  model: {
    accept: ".glb,.gltf,.usdz,model/gltf-binary,model/gltf+json,model/vnd.usdz+zip",
    maxMb: 60,
    label: "GLB, glTF o USDZ · máx. 60 MB",
    hint: "GLB es el formato 3D recomendado. USDZ se usa para realidad aumentada en iPhone."
  }
};

const icons = { image: ImageIcon, video: Film, model: Box };

function extensionAllowed(file: File, kind: MediaKind) {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (kind === "image") return ["jpg", "jpeg", "png", "webp", "avif"].includes(ext);
  if (kind === "video") return ["mp4", "webm"].includes(ext);
  return ["glb", "gltf", "usdz"].includes(ext);
}

export function MediaUpload({
  name,
  kind,
  defaultValue,
  multiple = false,
  label,
  hint
}: {
  name: string;
  kind: MediaKind;
  defaultValue?: string | null;
  multiple?: boolean;
  label?: string;
  hint?: string;
}) {
  const config = limits[kind];
  const Icon = icons[kind];
  const [urls, setUrls] = useState<string[]>(defaultValue ? [defaultValue] : []);
  const [manual, setManual] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        if (!extensionAllowed(file, kind)) {
          throw new Error(`Formato no permitido. Usa ${config.label}.`);
        }
        if (file.size > config.maxMb * 1024 * 1024) {
          throw new Error(`El archivo supera ${config.maxMb} MB.`);
        }
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
        const pathname = `productos/${kind}/${Date.now()}-${safeName}`;
        const result = await upload(pathname, file, {
          access: "public",
          handleUploadUrl: "/api/admin/upload/token",
          clientPayload: JSON.stringify({ kind }),
          multipart: file.size > 4 * 1024 * 1024,
          onUploadProgress: ({ percentage }) => setProgress(Math.round(percentage))
        });
        setUrls((current) => (multiple ? [...current, result.url] : [result.url]));
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "No se pudo subir el archivo.");
    } finally {
      setBusy(false);
      setProgress(0);
    }
  }

  function addManual() {
    const value = manual.trim();
    if (!/^https?:\/\//i.test(value) && !value.startsWith("/")) {
      setError("Introduce una URL válida o sube un archivo.");
      return;
    }
    setUrls((current) => (multiple ? [...current, value] : [value]));
    setManual("");
    setError(null);
  }

  return (
    <div className="space-y-2">
      {label && <p className="text-xs font-semibold text-ink/65 dark:text-white/55">{label}</p>}
      <div className="rounded-xl border border-dashed border-ink/15 bg-ivory/40 p-3 dark:border-white/15 dark:bg-white/5">
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg py-3 text-xs font-semibold text-copper transition hover:bg-white/50 dark:hover:bg-white/10">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          {busy ? `Subiendo… ${progress}%` : `Subir ${kind === "image" ? "imagen" : kind === "video" ? "vídeo" : "modelo 3D"}`}
          <input type="file" className="sr-only" accept={config.accept} multiple={multiple} disabled={busy} onChange={(event) => handleFiles(event.target.files)} />
        </label>
        <p className={helpClass}>{config.label}</p>
        {hint && <p className={helpClass}>{hint}</p>}
      </div>

      {urls.length > 0 && (
        <div className="grid gap-2 sm:grid-cols-2">
          {urls.map((url) => (
            <div key={url} className="flex items-center gap-2 rounded-xl border border-ink/10 bg-white p-2 dark:border-white/10 dark:bg-white/5">
              {kind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={url} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-ivory text-copper dark:bg-white/10"><Icon className="h-5 w-5" /></span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] text-ink/70 dark:text-white/60">{url.split("/").pop()}</p>
                <a href={url} target="_blank" rel="noreferrer" className="text-[10px] font-semibold text-copper">Abrir</a>
              </div>
              <button type="button" onClick={() => setUrls((current) => current.filter((item) => item !== url))} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20" aria-label="Quitar archivo"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
      )}

      {!busy && (
        <div className="flex gap-2">
          <input value={manual} onChange={(event) => setManual(event.target.value)} placeholder="O pega una URL https://…" className="h-9 min-w-0 flex-1 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5" />
          <button type="button" onClick={addManual} className={buttonGhostClass}>Añadir</button>
        </div>
      )}

      {urls.length === 0 && <p className={helpClass}>Todavía no hay archivos seleccionados.</p>}
      {error && <p className="text-[11px] font-semibold text-red-600">{error}</p>}

      {urls.map((url, index) => (
        <input key={`${url}-${index}`} type="hidden" name={name} value={url} />
      ))}
    </div>
  );
}
