import Link from "next/link";
import { AlertTriangle, CheckCircle2, Database, Download, HardDrive, Server, ShieldCheck, Terminal, Users } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonGhostClass, Notice } from "@/components/admin/forms";
import { resolveErrorAction } from "@/app/admin/fase2-actions";
import { deleteBackupAction, deleteErrorAction } from "@/app/admin/gestion-actions";

export default async function SystemPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const auth = await requirePermission("system.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;

  const [errors, backups, sessions, users, orders, products, audit, schedules, settings] = await Promise.all([
    prisma.errorLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
    prisma.backup.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
    prisma.session.count({ where: { revokedAt: null, expiresAt: { gt: new Date() } } }),
    prisma.user.count(),
    prisma.order.count(),
    prisma.product.count(),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 15 }),
    prisma.reportSchedule.findMany({ orderBy: { nextRunAt: "asc" }, take: 15, include: { user: { select: { name: true } } } }),
    prisma.setting.findMany()
  ]);
  const unresolved = errors.filter((error) => !error.resolvedAt).length;
  const databaseOk = Boolean(process.env.DATABASE_URL);
  const authOk = Boolean(process.env.AUTH_SECRET);
  const blobOk = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const dateLabel = (value: Date) => new Intl.DateTimeFormat(es ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value);
  const canEdit = auth.roleKey === "OWNER" || auth.permissionKeys.has("system.edit");

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Configuración" : "Settings"}
        title={es ? "Sistema y respaldos" : "System & backups"}
        text={es ? "Estado de servicios, errores recientes, sesiones, tareas programadas y copias de seguridad." : "Service health, recent errors, sessions, scheduled tasks and backups."}
        actions={<Link href="/admin/sistema/backup" className={buttonGhostClass}><Download className="h-3.5 w-3.5" /> {es ? "Descargar respaldo" : "Download backup"}</Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Sistema actualizado." : "System updated."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo completar la operación." : "The operation could not be completed."}</Notice></div>}

      <section className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={es ? "Base de datos" : "Database"} value={databaseOk ? (es ? "Conectada" : "Connected") : (es ? "Sin configurar" : "Not configured")} icon={<Database className="h-4 w-4" />} tone={databaseOk ? "success" : "warning"} />
        <StatCard label={es ? "Autenticación" : "Authentication"} value={authOk ? (es ? "Protegida" : "Protected") : (es ? "Clave por defecto" : "Default key")} icon={<ShieldCheck className="h-4 w-4" />} tone={authOk ? "success" : "warning"} />
        <StatCard label={es ? "Errores abiertos" : "Open errors"} value={String(unresolved)} icon={<AlertTriangle className="h-4 w-4" />} tone={unresolved > 0 ? "warning" : "success"} />
        <StatCard label={es ? "Sesiones activas" : "Active sessions"} value={String(sessions)} icon={<Users className="h-4 w-4" />} />
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><Server className="h-4 w-4 text-copper" /> {es ? "Servicios" : "Services"}</h2>
            <div className="mt-3 divide-y divide-ink/5 text-sm dark:divide-white/5">
              <div className="flex items-center justify-between py-2"><span>{es ? "PostgreSQL" : "PostgreSQL"}</span><StatusBadge status={databaseOk ? "ACTIVE" : "DRAFT"} locale={locale} /></div>
              <div className="flex items-center justify-between py-2"><span>{es ? "Almacenamiento de archivos (Blob)" : "File storage (Blob)"}</span><StatusBadge status={blobOk ? "ACTIVE" : "DRAFT"} locale={locale} /></div>
              <div className="flex items-center justify-between py-2"><span>{es ? "Protección de sesiones" : "Session protection"}</span><StatusBadge status={authOk ? "ACTIVE" : "DRAFT"} locale={locale} /></div>
              <div className="flex items-center justify-between py-2"><span>{es ? "Usuarios" : "Users"}</span><span className="font-semibold">{users}</span></div>
              <div className="flex items-center justify-between py-2"><span>{es ? "Pedidos" : "Orders"}</span><span className="font-semibold">{orders}</span></div>
              <div className="flex items-center justify-between py-2"><span>{es ? "Productos" : "Products"}</span><span className="font-semibold">{products}</span></div>
            </div>
            <p className="mt-3 text-[11px] text-muted dark:text-white/50">{es ? "Variables de entorno detectadas. Los valores secretos no se muestran." : "Environment variables detected. Secret values are not displayed."}</p>
          </AdminCard>

          <AdminCard>
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-serif text-xl"><AlertTriangle className="h-4 w-4 text-amber-600" /> {es ? "Errores recientes" : "Recent errors"}</h2><span className="text-[11px] text-muted">{unresolved} {es ? "abiertos" : "open"}</span></div>
            {errors.length === 0 ? <p className="mt-3 text-sm text-muted dark:text-white/55">{es ? "No hay errores registrados." : "No errors logged."}</p> : (
              <div className="mt-3 divide-y divide-ink/5 text-sm dark:divide-white/5">
                {errors.map((error) => (
                  <div key={error.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                    <div><p className="text-xs font-semibold">{error.level} · {error.path ?? "—"}</p><p className="mt-1 max-w-lg text-xs text-ink/70 dark:text-white/60">{error.message}</p><p className="text-[10px] text-muted">{dateLabel(error.createdAt)}</p></div>
                    <div className="flex items-center gap-2">
                      {error.resolvedAt ? <StatusBadge status="DELIVERED" locale={locale} /> : canEdit ? <form action={resolveErrorAction}><input type="hidden" name="id" value={error.id} /><button type="submit" className="text-[10px] font-semibold text-copper">{es ? "Marcar resuelto" : "Mark resolved"}</button></form> : <StatusBadge status="PENDING" locale={locale} />}
                      {canEdit && <form action={deleteErrorAction}><input type="hidden" name="id" value={error.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{es ? "Borrar" : "Delete"}</button></form>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><Terminal className="h-4 w-4 text-copper" /> {es ? "Actividad reciente" : "Recent activity"}</h2>
            <div className="mt-3 divide-y divide-ink/5 text-xs dark:divide-white/5">
              {audit.map((entry) => <div key={entry.id} className="flex flex-wrap justify-between gap-2 py-2"><span><span className="font-semibold">{entry.actorEmail}</span> · {entry.module}.{entry.action}</span><span className="text-muted">{dateLabel(entry.createdAt)}</span></div>)}
            </div>
          </AdminCard>
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <div className="flex items-center justify-between"><h2 className="flex items-center gap-2 font-serif text-xl"><HardDrive className="h-4 w-4 text-copper" /> {es ? "Copias de seguridad" : "Backups"}</h2><Link href="/admin/sistema/backup" className="text-[10px] font-semibold text-copper">{es ? "Crear" : "Create"}</Link></div>
            {backups.length === 0 ? <p className="mt-3 text-xs text-muted">{es ? "Sin copias. Descarga la primera." : "No backups. Download the first."}</p> : (
              <div className="mt-3 divide-y divide-ink/5 text-xs dark:divide-white/5">{backups.map((backup) => <div key={backup.id} className="flex items-center justify-between gap-2 py-2"><span className="truncate font-mono">{backup.filename}</span><span className="text-muted">{backup.size ? `${Math.round(backup.size / 1024)} KB` : "—"}</span>{canEdit && <form action={deleteBackupAction}><input type="hidden" name="id" value={backup.id} /><button type="submit" className="text-[10px] font-semibold text-red-600">{es ? "Borrar" : "Delete"}</button></form>}</div>)}</div>
            )}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Tareas programadas" : "Scheduled tasks"}</h2>
            {schedules.length === 0 ? <p className="mt-3 text-xs text-muted">{es ? "Sin reportes programados." : "No scheduled reports."}</p> : <div className="mt-3 divide-y divide-ink/5 text-xs dark:divide-white/5">{schedules.map((schedule) => <div key={schedule.id} className="py-2"><p className="font-semibold">{schedule.reportKey} · {schedule.frequency}</p><p className="text-[10px] text-muted">{schedule.user.name} · {schedule.nextRunAt ? dateLabel(schedule.nextRunAt) : "—"}</p></div>)}</div>}
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Ajustes guardados" : "Saved settings"}</h2>
            <div className="mt-3 divide-y divide-ink/5 text-xs dark:divide-white/5">{settings.map((setting) => <div key={setting.id} className="flex justify-between py-2"><span className="font-mono">{setting.key}</span><span className="text-muted">{dateLabel(setting.updatedAt)}</span></div>)}</div>
          </AdminCard>

          <AdminCard>
            <div className="flex items-start gap-3"><CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" /><p className="text-xs leading-5 text-muted dark:text-white/55">{es ? "El panel incluye auditoría, sesiones revocables, 2FA y control de permisos por rol. Revisa el registro de auditoría para el detalle completo." : "The panel includes audit logs, revocable sessions, 2FA and role permissions. Check the audit log for full detail."}</p></div>
            <Link href="/admin/auditoria" className="mt-3 inline-flex text-[11px] font-semibold text-copper">{es ? "Ver auditoría" : "View audit"} →</Link>
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}
