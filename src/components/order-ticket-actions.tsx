"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Download, FileText, Loader2, MessageCircle, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonGhostClass, buttonClass } from "@/components/admin/forms";

type Proof = { id: string; fileUrl: string; status: string; createdAt: string };

export function OrderTicketActions({
  orderId,
  code,
  total,
  ticketPath,
  locale,
  whatsappPhone,
  proofs = [],
  admin = false,
  canUpload = true,
  accessToken
}: {
  orderId: string;
  code: string;
  total: number;
  ticketPath: string;
  locale: "es" | "en";
  whatsappPhone: string;
  proofs?: Proof[];
  admin?: boolean;
  canUpload?: boolean;
  /** Enlace seguro del pedido de invitado: permite subir el comprobante sin cuenta. */
  accessToken?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const copy = locale === "es"
    ? {
        download: "Descargar PDF",
        whatsapp: "Enviar por WhatsApp",
        upload: "Subir comprobante",
        uploading: "Subiendo…",
        proof: "Comprobante de pago",
        pending: "En revisión",
        approved: "Aprobado",
        rejected: "Rechazado",
        view: "Ver",
        uploaded: "Comprobante recibido. Lo revisaremos y te avisaremos.",
        uploadError: "No pudimos subir el comprobante. Usa JPG, PNG, WebP o PDF de hasta 3,5 MB.",
        share: "Hola, comparto el ticket"
      }
    : {
        download: "Download PDF",
        whatsapp: "Send via WhatsApp",
        upload: "Upload proof",
        uploading: "Uploading…",
        proof: "Payment proof",
        pending: "In review",
        approved: "Approved",
        rejected: "Rejected",
        view: "View",
        uploaded: "Proof received. We'll review it and let you know.",
        uploadError: "We couldn't upload the proof. Use JPG, PNG, WebP or PDF up to 3.5 MB.",
        share: "Hi, here is the receipt"
      };

  const absoluteTicket = () => typeof window === "undefined" ? ticketPath : new URL(ticketPath, window.location.origin).toString();

  function share() {
    const digits = whatsappPhone.replace(/\D/g, "");
    const text = `${copy.share} ${code} · Yahi@rte: ${absoluteTicket()}`;
    window.open(`https://wa.me/${digits}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    setError(null);
    setMessage(null);
    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch(`/api/orders/${orderId}/proof${accessToken ? `?t=${encodeURIComponent(accessToken)}` : ""}`, { method: "POST", body: form });
      if (!response.ok) throw new Error("upload_failed");
      setMessage(copy.uploaded);
      router.refresh();
    } catch {
      setError(copy.uploadError);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className={cn("mt-4 rounded-card border p-3", admin ? "border-ink/8 bg-white dark:border-white/10 dark:bg-white/5" : "border-line bg-cream/60")}>
      <div className="flex flex-wrap gap-2">
        <a href={`${ticketPath}?download=1`} className={admin ? buttonClass : "btn btn-primary min-h-9 px-4 py-2 text-xs"}>
          <Download className="h-4 w-4" aria-hidden /> {copy.download}
        </a>
        <button type="button" onClick={share} className={admin ? buttonGhostClass : "btn btn-outline min-h-9 px-4 py-2 text-xs"}>
          <MessageCircle className="h-4 w-4" aria-hidden /> {copy.whatsapp}
        </button>
        {canUpload && (
          <>
            <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} className={admin ? buttonGhostClass : "btn btn-outline min-h-9 px-4 py-2 text-xs disabled:opacity-60"}>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Upload className="h-4 w-4" aria-hidden />}
              {uploading ? copy.uploading : copy.upload}
            </button>
            <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif,application/pdf" className="sr-only" onChange={(event) => upload(event.target.files?.[0])} />
          </>
        )}
      </div>

      {proofs.length > 0 && (
        <div className="mt-3 border-t border-line/70 pt-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{copy.proof}</p>
          <ul className="mt-2 space-y-1.5">
            {proofs.map((proof) => (
              <li key={proof.id} className="flex items-center justify-between gap-2 text-[11px]">
                <a href={proof.fileUrl} target="_blank" rel="noreferrer" className="inline-flex min-w-0 items-center gap-1.5 text-mauve-deep hover:underline">
                  <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden />
                  <span className="truncate">{copy.view} · {new Date(proof.createdAt).toLocaleDateString(locale === "es" ? "es-CU" : "en")}</span>
                </a>
                <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold", proof.status === "approved" ? "bg-emerald-50 text-emerald-700" : proof.status === "rejected" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700")}>
                  {proof.status === "approved" ? copy.approved : proof.status === "rejected" ? copy.rejected : copy.pending}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {message && <p className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden />{message}</p>}
      {error && <p className="mt-3 text-[11px] font-medium text-red-600">{error}</p>}
      <p className="sr-only">{copy.proof} {code} · ${total.toFixed(2)}</p>
    </div>
  );
}
