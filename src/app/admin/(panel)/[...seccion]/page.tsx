import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Construction, Sparkles } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { hasPermission } from "@/lib/permissions";
import { AdminCard, AdminPageHeader, Badge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Field, Input, Select, Textarea } from "@/components/admin/forms";
import { completeTaskAction, deleteNotificationAction, deleteTaskAction, markNotificationReadAction, saveTaskAction } from "@/app/admin/gestion-actions";

const modules: Record<string, { label: string; permission?: string; text: string; features: string[] }> = {
  entregas: { label: "nav.deliveries", permission: "deliveries.view", text: "Rutas, calendario de entregas, asignación de mensajeros y confirmación.", features: ["Rutas por zona y fecha", "Asignación y capacidad", "Confirmación y comprobantes", "Incidencias y reprogramaciones"] },
  pagos: { label: "nav.payments", permission: "payments.view", text: "Comprobantes, conciliación y reembolsos.", features: ["Revisión de comprobantes", "Conciliación por método", "Reembolsos con motivo", "Cierre de caja"] },
  combos: { label: "nav.combos", permission: "combos.view", text: "Constructores de combos, niveles y precios especiales.", features: ["Constructor de combos", "Precios por nivel", "Disponibilidad", "Vista previa en la tienda"] },
  inventario: { label: "nav.inventory", permission: "inventory.view", text: "Existencias, movimientos y alertas de stock.", features: ["Entradas y ajustes", "Reservas por pedido", "Alertas de mínimos", "Historial de movimientos"] },
  marketing: { label: "nav.marketing", permission: "marketing.view", text: "Cupones, campañas, reseñas y fidelización.", features: ["Cupones y promociones", "Campañas por segmento", "Reseñas y testimonios", "Programa de puntos"] },
  contenido: { label: "nav.content", permission: "content.view", text: "Páginas, blog, portafolio y textos de la tienda.", features: ["Editor de páginas", "Blog y categorías", "Portafolio de eventos", "Publicación programada"] },
  seo: { label: "nav.seo", permission: "seo.view", text: "Metadatos, redirecciones, sitemap y analítica.", features: ["Metadatos por página", "Redirecciones 301", "Sitemap y robots", "Eventos de analítica"] },
  reportes: { label: "nav.reports", permission: "reports.view", text: "Ventas, márgenes, eventos y rendimiento.", features: ["Ventas por período", "Márgenes y costos", "Rentabilidad por evento", "Exportación CSV"] },
  comunicaciones: { label: "nav.communications", permission: "communications.view", text: "Bandeja de entrada, plantillas y respuestas rápidas.", features: ["WhatsApp y email", "Plantillas bilingües", "Respuestas rápidas", "Historial por cliente"] },
  sistema: { label: "nav.system", permission: "system.view", text: "Salud del sistema, errores y copias de seguridad.", features: ["Estado de servicios", "Errores recientes", "Copias de seguridad", "Tareas programadas"] },
  ayuda: { label: "common.help", text: "Guías cortas para el equipo.", features: ["Primeros pasos", "Pedidos y pagos", "Eventos y presupuestos", "Preguntas frecuentes"] }
};

export default async function ModulePage({ params }: { params: Promise<{ seccion: string[] }> }) {
  const auth = await requireAuth();
  const locale = await getAdminLocale();
  const { seccion } = await params;
  const key = seccion[0] ?? "";
  const config = modules[key];
  const permission = config?.permission ?? (key === "productos" ? "catalog.view" : key === "eventos" ? "events.view" : key === "clientes" ? "customers.view" : undefined);
  if (permission && !hasPermission(auth, permission)) redirect("/admin/sin-permiso");

  if (key === "notificaciones") {
    const notifications = await prisma.notification.findMany({ where: { userId: auth.user.id }, orderBy: { createdAt: "desc" }, take: 30 });
    return (
      <div>
        <AdminPageHeader eyebrow="Yahi@rte" title={adminT(locale, "common.notifications")} text={locale === "es" ? "Avisos internos del panel." : "Internal panel notifications."} />
        <AdminCard>
          {notifications.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{locale === "es" ? "No tienes notificaciones." : "You have no notifications."}</p> : (
            <div className="divide-y divide-ink/5 dark:divide-white/5">
              {notifications.map((notification) => (
                <div key={notification.id} className="flex items-start justify-between gap-3 py-3">
                  <div><p className="text-sm font-medium">{notification.title}</p><p className="mt-1 text-xs text-muted dark:text-white/55">{notification.body}</p></div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={notification.readAt ? "neutral" : "warning"}>{notification.readAt ? "Leída" : "Nueva"}</Badge>
                    {!notification.readAt && <form action={markNotificationReadAction}><input type="hidden" name="id" value={notification.id} /><button type="submit" className="text-[10px] font-semibold text-copper">{locale === "es" ? "Marcar leída" : "Mark read"}</button></form>}
                    <form action={deleteNotificationAction}><input type="hidden" name="id" value={notification.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{locale === "es" ? "Borrar" : "Delete"}</button></form>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminCard>
      </div>
    );
  }

  if (key === "tareas") {
    const tasks = await prisma.task.findMany({ where: { assigneeId: auth.user.id }, orderBy: [{ status: "asc" }, { dueAt: "asc" }], take: 50 });
    return (
      <div>
        <AdminPageHeader eyebrow="Yahi@rte" title={adminT(locale, "common.tasks")} text={locale === "es" ? "Tus tareas del día y de la semana." : "Your tasks for today and the week."} />
        <div className="grid gap-5 xl:grid-cols-[0.8fr_1.2fr]">
          <AdminCard>
            <h2 className="font-serif text-xl">{locale === "es" ? "Nueva tarea" : "New task"}</h2>
            <form action={saveTaskAction} className="mt-3 space-y-3">
              <Field label={locale === "es" ? "Título" : "Title"}><Input name="title" required /></Field>
              <Field label={locale === "es" ? "Detalle" : "Detail"}><Textarea name="description" className="min-h-16" /></Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={locale === "es" ? "Prioridad" : "Priority"}><Select name="priority" defaultValue="MEDIUM"><option value="LOW">LOW</option><option value="MEDIUM">MEDIUM</option><option value="HIGH">HIGH</option><option value="URGENT">URGENT</option></Select></Field>
                <Field label={locale === "es" ? "Vence" : "Due"}><Input type="date" name="dueAt" /></Field>
              </div>
              <button type="submit" className={buttonClass}>{locale === "es" ? "Crear tarea" : "Create task"}</button>
            </form>
          </AdminCard>
          <AdminCard>
            {tasks.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{locale === "es" ? "No tienes tareas pendientes." : "You have no pending tasks."}</p> : (
              <div className="divide-y divide-ink/5 dark:divide-white/5">
                {tasks.map((task) => (
                  <div key={task.id} className="py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div><p className="text-sm font-medium">{task.title}</p><p className="mt-1 text-xs text-muted dark:text-white/55">{task.dueAt ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "medium" }).format(task.dueAt) : "—"} · {task.priority}</p></div>
                      <div className="flex items-center gap-2"><Badge tone={task.status === "DONE" ? "success" : task.status === "CANCELLED" ? "danger" : "warning"}>{task.status}</Badge>{task.status !== "DONE" && <form action={completeTaskAction}><input type="hidden" name="id" value={task.id} /><button type="submit" className="text-[10px] font-semibold text-emerald-700">{locale === "es" ? "Completar" : "Complete"}</button></form>}</div>
                    </div>
                    <details className="mt-1">
                      <summary className="cursor-pointer text-[10px] font-semibold text-copper">{locale === "es" ? "Editar" : "Edit"}</summary>
                      <form action={saveTaskAction} className="mt-2 space-y-2">
                        <input type="hidden" name="id" value={task.id} />
                        <Field label={locale === "es" ? "Título" : "Title"}><Input name="title" defaultValue={task.title} required /></Field>
                        <Field label={locale === "es" ? "Detalle" : "Detail"}><Textarea name="description" defaultValue={task.description ?? ""} className="min-h-16" /></Field>
                        <div className="grid grid-cols-2 gap-2">
                          <Field label={locale === "es" ? "Prioridad" : "Priority"}><Select name="priority" defaultValue={task.priority}><option value="LOW">LOW</option><option value="MEDIUM">MEDIUM</option><option value="HIGH">HIGH</option><option value="URGENT">URGENT</option></Select></Field>
                          <Field label={locale === "es" ? "Vence" : "Due"}><Input type="date" name="dueAt" defaultValue={task.dueAt ? task.dueAt.toISOString().slice(0, 10) : ""} /></Field>
                        </div>
                        <button type="submit" className={buttonGhostClass}>{locale === "es" ? "Guardar" : "Save"}</button>
                      </form>
                      <form action={deleteTaskAction} className="mt-1"><input type="hidden" name="id" value={task.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{locale === "es" ? "Eliminar" : "Delete"}</button></form>
                    </details>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>
        </div>
      </div>
    );
  }

  const label = config ? adminT(locale, config.label) : key.replaceAll("-", " ");
  const text = config?.text ?? (locale === "es" ? "Este módulo está en preparación dentro de la fase 2 del panel." : "This module is being prepared in phase 2 of the panel.");
  const features = config?.features ?? [];

  return (
    <div>
      <AdminPageHeader eyebrow={locale === "es" ? "Fase 2" : "Phase 2"} title={label} text={text} />
      <AdminCard className="max-w-3xl">
        <div className="flex items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-copper/10 text-copper"><Construction className="h-6 w-6" /></span>
          <div>
            <h2 className="font-serif text-xl">{locale === "es" ? "Módulo preparado para la siguiente fase" : "Module ready for the next phase"}</h2>
            <p className="mt-2 text-sm leading-6 text-muted dark:text-white/50">{locale === "es" ? "La base de datos, los permisos y la navegación ya están listos. Las pantallas de este módulo se completan en la fase 2, con el mismo diseño y el mismo control de acceso." : "The database, permissions and navigation are ready. This module's screens are completed in phase 2, with the same design and access control."}</p>
            <ul className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              {features.map((feature) => <li key={feature} className="flex items-center gap-2 text-ink/70 dark:text-white/60"><Sparkles className="h-3.5 w-3.5 text-copper" /> {feature}</li>)}
            </ul>
            <Link href="/admin" className="mt-5 inline-flex items-center gap-2 rounded-full bg-copper-solid px-4 py-2 text-xs font-semibold text-white">{adminT(locale, "nav.dashboard")} <ArrowRight className="h-3.5 w-3.5" /></Link>
          </div>
        </div>
      </AdminCard>
    </div>
  );
}
