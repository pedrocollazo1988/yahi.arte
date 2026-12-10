import type { Locale } from "@/lib/i18n";

export type StatusTone = "neutral" | "success" | "warning" | "danger" | "info";

const labels: Record<string, { es: string; en: string; tone: StatusTone }> = {
  PENDING: { es: "Pendiente", en: "Pending", tone: "warning" },
  PENDING_WHATSAPP: { es: "Pendiente por WhatsApp", en: "Pending WhatsApp", tone: "warning" },
  PAYMENT_REVIEW: { es: "Pago en revisión", en: "Payment review", tone: "info" },
  PAID: { es: "Pagado", en: "Paid", tone: "success" },
  PREPARING: { es: "En preparación", en: "Preparing", tone: "info" },
  READY: { es: "Listo para entregar", en: "Ready", tone: "info" },
  OUT_FOR_DELIVERY: { es: "En camino", en: "Out for delivery", tone: "info" },
  DELIVERED: { es: "Entregado", en: "Delivered", tone: "success" },
  CANCELLED: { es: "Cancelado", en: "Cancelled", tone: "danger" },
  RETURNED: { es: "Devuelto", en: "Returned", tone: "danger" },
  NEW: { es: "Nueva", en: "New", tone: "warning" },
  CONTACTED: { es: "En contacto", en: "Contacted", tone: "info" },
  QUOTE_SENT: { es: "Presupuesto enviado", en: "Quote sent", tone: "info" },
  DEPOSIT_RECEIVED: { es: "Anticipo recibido", en: "Deposit received", tone: "success" },
  CONFIRMED: { es: "Confirmado", en: "Confirmed", tone: "success" },
  COMPLETED: { es: "Realizado", en: "Completed", tone: "success" },
  LOST: { es: "Perdido", en: "Lost", tone: "danger" },
  ACTIVE: { es: "Activo", en: "Active", tone: "success" },
  SUSPENDED: { es: "Suspendido", en: "Suspended", tone: "danger" },
  INVITED: { es: "Invitado", en: "Invited", tone: "warning" },
  DRAFT: { es: "Borrador", en: "Draft", tone: "neutral" },
  SOLD_OUT: { es: "Agotado", en: "Sold out", tone: "danger" },
  ARCHIVED: { es: "Archivado", en: "Archived", tone: "neutral" },
  REVIEW: { es: "En revisión", en: "Review", tone: "warning" },
  FAILED: { es: "Fallido", en: "Failed", tone: "danger" },
  REFUNDED: { es: "Reembolsado", en: "Refunded", tone: "neutral" },
  PARTIAL: { es: "Pago parcial", en: "Partial", tone: "warning" },
  TODO: { es: "Por hacer", en: "To do", tone: "neutral" },
  IN_PROGRESS: { es: "En curso", en: "In progress", tone: "info" },
  DONE: { es: "Completada", en: "Done", tone: "success" },
  SENT: { es: "Enviado", en: "Sent", tone: "info" },
  ACCEPTED: { es: "Aceptado", en: "Accepted", tone: "success" },
  CHANGES_REQUESTED: { es: "Cambios solicitados", en: "Changes requested", tone: "warning" },
  EXPIRED: { es: "Vencido", en: "Expired", tone: "neutral" },
  APPROVED: { es: "Aprobado", en: "Approved", tone: "success" },
  REJECTED: { es: "Rechazado", en: "Rejected", tone: "danger" },
  LOW: { es: "Baja", en: "Low", tone: "neutral" },
  MEDIUM: { es: "Media", en: "Medium", tone: "info" },
  HIGH: { es: "Alta", en: "High", tone: "warning" },
  URGENT: { es: "Urgente", en: "Urgent", tone: "danger" },
  SELF: { es: "Para mí", en: "For me", tone: "neutral" },
  GIFT: { es: "Regalo", en: "Gift", tone: "info" },
  ABROAD: { es: "Desde el exterior", en: "From abroad", tone: "info" },
  WEB: { es: "Web", en: "Web", tone: "neutral" },
  WHATSAPP: { es: "WhatsApp", en: "WhatsApp", tone: "info" },
  STORE: { es: "Tienda", en: "Store", tone: "neutral" },
  SCHEDULED: { es: "Programada", en: "Scheduled", tone: "info" },
  OPEN: { es: "Abierta", en: "Open", tone: "info" },
  CLOSED: { es: "Cerrada", en: "Closed", tone: "neutral" },
  PUBLISHED: { es: "Publicado", en: "Published", tone: "success" },
  HIDDEN: { es: "Oculto", en: "Hidden", tone: "neutral" },
  APPROVED_REVIEW: { es: "Aprobada", en: "Approved", tone: "success" },
  PENDING_SUBSCRIBER: { es: "Pendiente de confirmar", en: "Pending confirmation", tone: "warning" },
  ACTIVE_SUBSCRIBER: { es: "Activo", en: "Active", tone: "success" },
  UNSUBSCRIBED: { es: "Desuscrito", en: "Unsubscribed", tone: "neutral" },
  RESCHEDULED: { es: "Reprogramada", en: "Rescheduled", tone: "info" },
  NO_SHOW: { es: "No asistió", en: "No show", tone: "danger" },
  LATE: { es: "Llegó tarde", en: "Late", tone: "warning" },
  RESERVED: { es: "Reservado", en: "Reserved", tone: "info" },
  AVAILABLE: { es: "Disponible", en: "Available", tone: "success" },
  PLANNED: { es: "Planificada", en: "Planned", tone: "info" },
  DELIVERY: { es: "Envío a domicilio", en: "Delivery", tone: "neutral" },
  PICKUP: { es: "Recogida en el local", en: "Pickup", tone: "info" },
  BOUNCED: { es: "Rebotado", en: "Bounced", tone: "danger" }
};

// Pedro (dic 2026): los estados se muestran SIEMPRE en español, también con la tienda o el panel en inglés.
// `locale` se mantiene en la firma para no tocar a quien ya la llama.
export function statusLabel(status: string, _locale?: Locale) {
  const entry = labels[status] ?? labels[status.toUpperCase()];
  if (entry) return entry.es;
  const plain = status.replaceAll("_", " ").toLowerCase();
  return plain.charAt(0).toUpperCase() + plain.slice(1);
}

export function statusTone(status: string): StatusTone {
  return (labels[status] ?? labels[status.toUpperCase()])?.tone ?? "neutral";
}

export function isKnownStatus(status: string) {
  return Boolean(labels[status]);
}
