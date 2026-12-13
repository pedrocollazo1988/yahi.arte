import Link from "next/link";
import { CalendarCheck, CalendarClock, Clock, Link2, Package } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";
import { AdminCard, AdminPageHeader, Badge, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Checkbox, Field, FormActions, Input, Notice, SectionHeader, Select, Textarea } from "@/components/admin/forms";
import {
  addBlockedDateAction,
  appointmentNotesAction,
  appointmentRescheduleAction,
  appointmentStatusAction,
  disconnectCalendarAction,
  removeBlockedDateAction,
  saveAgendaAction,
  saveAppointmentTypeAction,
  saveCalendarIdAction,
  saveRentalKitAction
} from "@/app/admin/tienda-actions";
import { getAgendaSettings, whenText } from "@/lib/agenda";
import { calendarRedirectUri, getCalendarSettings, googleCalendarConfigured } from "@/lib/google-calendar";
import { addDaysYmd, cubaHm, cubaToDate, cubaYmd, formatCubaDate } from "@/lib/cuba-time";
import { formatPrice } from "@/lib/utils";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "citas", label: "Citas" },
  { key: "tipos", label: "Tipos de cita" },
  { key: "horario", label: "Horario y cierres" },
  { key: "alquiler", label: "Kits de alquiler" },
  { key: "google", label: "Google Calendar" }
] as const;

const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

const ERRORS: Record<string, string> = {
  invalid: "Revisa los datos: hay campos vacíos o con un formato no válido.",
  taken: "Ese día u hora ya no está disponible. Elige otro.",
  hours: "La hora de cierre debe ser posterior a la de apertura en los días abiertos.",
  price: "Para activar un kit ponle un precio mayor que 0.",
  config: "Faltan las credenciales de Google en el servidor (GOOGLE_CLIENT_ID y GOOGLE_CLIENT_SECRET).",
  denied: "Google no autorizó la conexión. Vuelve a intentarlo y acepta los permisos.",
  state: "La conexión caducó o no coincide. Vuelve a pulsar «Conectar».",
  token: "Google no devolvió un permiso permanente. Quita el acceso de Yahi@rte en tu cuenta de Google y conecta de nuevo."
};

const FILTERS = [
  { key: "proximas", label: "Próximas" },
  { key: "pendientes", label: "Por confirmar" },
  { key: "pasadas", label: "Pasadas" },
  { key: "todas", label: "Todas" }
] as const;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

export default async function CitasPage({ searchParams }: { searchParams: SearchParams }) {
  const auth = await requirePermission("events.view");
  const canEdit = hasPermission(auth, "events.edit");
  const canSettings = hasPermission(auth, "settings.edit");
  const params = await searchParams;
  const tab = TABS.some((item) => item.key === one(params.tab)) ? one(params.tab) : "citas";
  const filter = FILTERS.some((item) => item.key === one(params.f)) ? one(params.f) : "proximas";
  const saved = one(params.saved) === "1";
  const connected = one(params.connected) === "1";
  const error = ERRORS[one(params.error)];
  const now = new Date();
  const today = cubaYmd(now);

  const [pendingCount, upcomingCount, todayCount, kitsActive] = await Promise.all([
    prisma.appointment.count({ where: { status: "PENDING", endAt: { gte: now } } }),
    prisma.appointment.count({ where: { status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] }, endAt: { gte: now } } }),
    prisma.appointment.count({ where: { status: { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] }, day: { gte: cubaToDate(today), lt: cubaToDate(addDaysYmd(today, 1)) } } }),
    prisma.rentalKit.count({ where: { active: true } })
  ]);

  return (
    <div>
      <AdminPageHeader
        eyebrow="Eventos"
        title="Citas y alquiler"
        text="Reservas por día con el negocio. Al reservar, confirmar, cambiar o cancelar, el cliente y el negocio reciben un correo con la cita para su calendario."
        actions={
          <Link href="/es/reservar-cita" target="_blank" className={buttonGhostClass}>
            <Link2 className="h-3.5 w-3.5" /> Ver página pública
          </Link>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Por confirmar" value={String(pendingCount)} icon={<Clock className="h-4 w-4" />} tone="warning" />
        <StatCard label="Próximas" value={String(upcomingCount)} icon={<CalendarClock className="h-4 w-4" />} />
        <StatCard label="Hoy" value={String(todayCount)} icon={<CalendarCheck className="h-4 w-4" />} tone="success" />
        <StatCard label="Kits activos" value={String(kitsActive)} icon={<Package className="h-4 w-4" />} tone="neutral" />
      </div>

      <nav className="mb-5 flex flex-wrap gap-2" aria-label="Secciones">
        {TABS.map((item) => (
          <Link
            key={item.key}
            href={`/admin/citas?tab=${item.key}`}
            aria-current={tab === item.key ? "page" : undefined}
            className={cn(buttonGhostClass, tab === item.key && "border-copper/50 bg-copper/10 text-copper")}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="mb-4 space-y-2">
        {saved && <Notice tone="success">Cambios guardados.</Notice>}
        {connected && <Notice tone="success">Google Calendar quedó conectado. Las nuevas citas se crearán en tu calendario.</Notice>}
        {error && <Notice tone="error">{error}</Notice>}
      </div>

      {tab === "citas" && <AppointmentsTab filter={filter} canEdit={canEdit} now={now} />}
      {tab === "tipos" && <TypesTab canEdit={canEdit} />}
      {tab === "horario" && <ScheduleTab canEdit={canEdit} />}
      {tab === "alquiler" && <KitsTab canEdit={canEdit} />}
      {tab === "google" && <GoogleTab canEdit={canSettings} />}
    </div>
  );
}

async function AppointmentsTab({ filter, canEdit, now }: { filter: string; canEdit: boolean; now: Date }) {
  const active = { in: ["PENDING", "CONFIRMED", "RESCHEDULED"] as ("PENDING" | "CONFIRMED" | "RESCHEDULED")[] };
  const where =
    filter === "pendientes"
      ? { status: "PENDING" as const, endAt: { gte: now } }
      : filter === "pasadas"
        ? { endAt: { lt: now } }
        : filter === "todas"
          ? {}
          : { status: active, endAt: { gte: now } };
  const appointments = await prisma.appointment.findMany({
    where,
    include: { type: true, kit: true },
    orderBy: { startAt: filter === "pasadas" || filter === "todas" ? "desc" : "asc" },
    take: 100
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Link key={item.key} href={`/admin/citas?tab=citas&f=${item.key}`} className={cn(buttonGhostClass, filter === item.key && "border-copper/50 text-copper")}>
            {item.label}
          </Link>
        ))}
      </div>
      {appointments.length === 0 && <EmptyState title="No hay citas aquí" text="Cuando un cliente reserve desde la web aparecerá en esta lista." />}
      {appointments.map((appointment) => {
        const open = ["PENDING", "CONFIRMED", "RESCHEDULED"].includes(appointment.status);
        return (
          <AdminCard key={appointment.id}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-copper">{appointment.code} · {appointment.kit?.nameEs ?? appointment.type.nameEs}</p>
                <p className="mt-1 font-serif text-xl text-ink dark:text-white">{appointment.name}</p>
                <p className="mt-1 text-sm text-ink/70 dark:text-white/65">{whenText(appointment, "es")}</p>
                <p className="mt-1 text-xs text-muted dark:text-white/55">
                  <a className="hover:text-copper" href={`mailto:${appointment.email}`}>{appointment.email}</a> ·{" "}
                  <a className="hover:text-copper" href={`https://wa.me/${appointment.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">{appointment.phone}</a>
                  {appointment.idCard ? ` · CI ${appointment.idCard}` : ""}
                </p>
                {appointment.depositPercent > 0 && appointment.kit && (
                  <p className="mt-1 text-xs font-semibold text-copper">Anticipo {appointment.depositPercent} %: {formatPrice(Number(appointment.kit.priceUsd) * appointment.days * appointment.depositPercent / 100)}</p>
                )}
                {appointment.kit && (
                  <p className="mt-1 text-xs text-muted dark:text-white/55">
                    Alquiler: {formatPrice(Number(appointment.kit.priceUsd) * appointment.days)} · Depósito {formatPrice(Number(appointment.kit.depositUsd))}
                  </p>
                )}
                {appointment.notes && <p className="mt-2 max-w-2xl whitespace-pre-line text-sm text-ink/75 dark:text-white/70">“{appointment.notes}”</p>}
                {appointment.cancelReason && <p className="mt-2 text-xs text-red-600 dark:text-red-300">Motivo de cancelación: {appointment.cancelReason}</p>}
              </div>
              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={appointment.status} locale="es" />
                {appointment.googleEventId && <Badge tone="success">En Google Calendar</Badge>}
                {appointment.googleSyncError && <Badge tone="warning">Google: pendiente de sincronizar</Badge>}
              </div>
            </div>

            {canEdit && (
              <div className="mt-4 grid gap-4 border-t border-ink/8 pt-4 dark:border-white/10 lg:grid-cols-3">
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-ink/65 dark:text-white/55">Estado</p>
                  <div className="flex flex-wrap gap-2">
                    {appointment.status === "PENDING" && <StatusButton id={appointment.id} status="CONFIRMED" label="Confirmar" primary />}
                    {open && appointment.startAt < now && <StatusButton id={appointment.id} status="COMPLETED" label="Marcar realizada" />}
                    {open && appointment.startAt < now && <StatusButton id={appointment.id} status="NO_SHOW" label="No asistió" />}
                  </div>
                  {open && (
                    <form action={appointmentStatusAction} className="flex gap-2">
                      <input type="hidden" name="id" value={appointment.id} />
                      <input type="hidden" name="status" value="CANCELLED" />
                      <Input name="reason" placeholder="Motivo (se envía al cliente)" maxLength={200} aria-label="Motivo de cancelación" />
                      <button className={buttonGhostClass}>Cancelar</button>
                    </form>
                  )}
                </div>
                {open ? (
                  <form action={appointmentRescheduleAction} className="space-y-2">
                    <p className="text-xs font-semibold text-ink/65 dark:text-white/55">Cambiar fecha</p>
                    <input type="hidden" name="id" value={appointment.id} />
                    <div className="flex gap-2">
                      <Input type="date" name="date" required min={cubaYmd(now)} defaultValue={cubaYmd(appointment.startAt)} aria-label="Nueva fecha" />
                      {!appointment.allDay && <Input type="time" name="time" step={900} defaultValue={cubaHm(appointment.startAt)} aria-label="Nueva hora" />}
                    </div>
                    <button className={buttonGhostClass}>Cambiar y avisar</button>
                  </form>
                ) : (
                  <div />
                )}
                <form action={appointmentNotesAction} className="space-y-2">
                  <p className="text-xs font-semibold text-ink/65 dark:text-white/55">Notas internas (no las ve el cliente)</p>
                  <input type="hidden" name="id" value={appointment.id} />
                  <Textarea name="internalNotes" defaultValue={appointment.internalNotes ?? ""} maxLength={1000} className="min-h-16" aria-label="Notas internas" />
                  <button className={buttonGhostClass}>Guardar nota</button>
                </form>
              </div>
            )}
          </AdminCard>
        );
      })}
    </div>
  );
}

function StatusButton({ id, status, label, primary }: { id: string; status: string; label: string; primary?: boolean }) {
  return (
    <form action={appointmentStatusAction}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button className={primary ? buttonClass : buttonGhostClass}>{label}</button>
    </form>
  );
}

async function TypesTab({ canEdit }: { canEdit: boolean }) {
  const types = await prisma.appointmentType.findMany({ orderBy: [{ position: "asc" }, { nameEs: "asc" }], include: { _count: { select: { appointments: true } } } });
  return (
    <div className="space-y-4">
      <SectionHeader
        title="Tipos de cita"
        text="«Por hora» reserva un turno dentro del horario. «Día completo» reserva el día entero con un cupo por día (por ejemplo, para eventos). El tipo «alquiler-decoracion» lo usan los kits de alquiler."
      />
      {types.map((type) => (
        <AdminCard key={type.id}>
          <details>
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
              <span>
                <span className="font-serif text-lg text-ink dark:text-white">{type.nameEs}</span>
                <span className="ml-2 text-xs text-muted dark:text-white/55">
                  {type.mode === "day" ? `Día completo · ${type.capacityPerDay} por día` : `${type.durationMin} min`} · {type._count.appointments} reservas
                </span>
              </span>
              <span className="flex gap-2">
                {type.autoConfirm && <Badge tone="info">Confirma solo</Badge>}
                <Badge tone={type.active ? "success" : "neutral"}>{type.active ? "Activo" : "Inactivo"}</Badge>
              </span>
            </summary>
            {canEdit && <TypeForm type={type} />}
          </details>
        </AdminCard>
      ))}
      {canEdit && (
        <AdminCard>
          <SectionHeader title="Nuevo tipo de cita" />
          <TypeForm />
        </AdminCard>
      )}
    </div>
  );
}

type TypeRow = Awaited<ReturnType<typeof prisma.appointmentType.findMany>>[number];

function TypeForm({ type }: { type?: TypeRow }) {
  return (
    <form action={saveAppointmentTypeAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {type && <input type="hidden" name="id" value={type.id} />}
      <Field label="Nombre" className="sm:col-span-2"><Input name="nameEs" required minLength={2} maxLength={80} defaultValue={type?.nameEs} /></Field>
      <Field label="Nombre en inglés (opcional)" className="sm:col-span-2"><Input name="nameEn" maxLength={80} defaultValue={type?.nameEn ?? ""} /></Field>
      <Field label="Descripción para el cliente" className="sm:col-span-2 lg:col-span-4"><Textarea name="descriptionEs" maxLength={400} defaultValue={type?.descriptionEs ?? ""} className="min-h-16" /></Field>
      <Field label="Modo">
        <Select name="mode" defaultValue={type?.mode ?? "slot"}>
          <option value="slot">Por hora</option>
          <option value="day">Día completo</option>
        </Select>
      </Field>
      <Field label="Duración (minutos)" hint="Solo para «Por hora»."><Input type="number" name="durationMin" min={15} max={600} step={5} defaultValue={type?.durationMin ?? 60} /></Field>
      <Field label="Margen entre citas (min)"><Input type="number" name="bufferMin" min={0} max={240} step={5} defaultValue={type?.bufferMin ?? 15} /></Field>
      <Field label="Cupos por día"><Input type="number" name="capacityPerDay" min={1} max={50} defaultValue={type?.capacityPerDay ?? 1} /></Field>
      <Field label="Orden"><Input type="number" name="position" min={0} max={99} defaultValue={type?.position ?? 0} /></Field>
      <div className="flex flex-col justify-end gap-2 sm:col-span-1 lg:col-span-3">
        <Checkbox name="autoConfirm" label="Confirmar automáticamente al reservar" defaultChecked={type?.autoConfirm ?? false} />
        <Checkbox name="active" label="Visible en la web" defaultChecked={type?.active ?? true} />
      </div>
      <FormActions><button className={buttonClass}>{type ? "Guardar cambios" : "Crear tipo"}</button></FormActions>
    </form>
  );
}

async function ScheduleTab({ canEdit }: { canEdit: boolean }) {
  const [settings, blocked] = await Promise.all([
    getAgendaSettings(),
    prisma.blockedDate.findMany({ where: { date: { gte: new Date(Date.now() - 86400000) } }, orderBy: { date: "asc" } })
  ]);
  const typeLabel: Record<string, string> = { general: "Todo cerrado", agenda: "Solo citas", delivery: "Solo entregas", events: "Solo eventos" };
  return (
    <div className="grid gap-4 xl:grid-cols-[1.3fr_1fr]">
      <AdminCard>
        <SectionHeader title="Horario de atención" text="Hora de Cuba. Las citas por hora solo se ofrecen dentro de este horario." />
        <form action={saveAgendaAction} className="space-y-4">
          <div className="space-y-2">
            {settings.week.map((day, index) => (
              <div key={DAYS[index]} className="grid grid-cols-[7rem_auto_1fr_1fr] items-center gap-2">
                <span className="text-sm text-ink dark:text-white">{DAYS[index]}</span>
                <input type="checkbox" name={`open-${index}`} defaultChecked={day.open} className="h-4 w-4 accent-copper-solid" aria-label={`Abierto el ${DAYS[index]}`} disabled={!canEdit} />
                <Input type="time" name={`start-${index}`} defaultValue={day.start} step={900} aria-label={`Apertura ${DAYS[index]}`} disabled={!canEdit} />
                <Input type="time" name={`end-${index}`} defaultValue={day.end} step={900} aria-label={`Cierre ${DAYS[index]}`} disabled={!canEdit} />
              </div>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Antelación mínima (horas)" hint="Cuánto antes hay que reservar."><Input type="number" name="minNoticeHours" min={0} max={720} defaultValue={settings.minNoticeHours} disabled={!canEdit} /></Field>
            <Field label="Reservar hasta (días)" hint="Cuántos días hacia delante se muestran."><Input type="number" name="maxDaysAhead" min={7} max={365} defaultValue={settings.maxDaysAhead} disabled={!canEdit} /></Field>
            <Field label="Cancelar o cambiar hasta (horas antes)" hint="Después el cliente debe escribir por WhatsApp."><Input type="number" name="cancelHours" min={0} max={720} defaultValue={settings.cancelHours} disabled={!canEdit} /></Field>
            <Field label="Recordatorio (horas antes)"><Input type="number" name="reminderHours" min={1} max={168} defaultValue={settings.reminderHours} disabled={!canEdit} /></Field>
            <Field label="Dirección de las citas" className="sm:col-span-2" hint="Se incluye en el correo y en el calendario."><Input name="address" maxLength={200} defaultValue={settings.address} disabled={!canEdit} /></Field>
          </div>
          {canEdit && <FormActions><button className={buttonClass}>Guardar horario</button></FormActions>}
        </form>
      </AdminCard>

      <AdminCard>
        <SectionHeader title="Días cerrados" text="Feriados, vacaciones o días sin entregas. Se respetan en citas, pedidos y eventos según el tipo." />
        {canEdit && (
          <form action={addBlockedDateAction} className="mb-4 grid gap-2 sm:grid-cols-2">
            <Field label="Fecha"><Input type="date" name="date" required min={cubaYmd(new Date())} /></Field>
            <Field label="Afecta a">
              <Select name="type" defaultValue="general">
                <option value="general">Todo (citas y entregas)</option>
                <option value="agenda">Solo citas</option>
                <option value="delivery">Solo entregas</option>
              </Select>
            </Field>
            <Field label="Motivo" className="sm:col-span-2"><Input name="reason" maxLength={120} placeholder="Ej.: 1 de enero" /></Field>
            <FormActions><button className={buttonClass}>Añadir</button></FormActions>
          </form>
        )}
        {blocked.length === 0 ? (
          <p className="text-sm text-muted dark:text-white/55">No hay días cerrados próximos.</p>
        ) : (
          <ul className="divide-y divide-ink/8 dark:divide-white/10">
            {blocked.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                <span>
                  <span className="text-ink dark:text-white">{formatCubaDate(item.date, "es")}</span>
                  <span className="ml-2 text-xs text-muted dark:text-white/55">{item.reason} · {typeLabel[item.type] ?? item.type}</span>
                </span>
                {canEdit && (
                  <form action={removeBlockedDateAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button className="text-xs font-semibold text-red-600 hover:underline dark:text-red-300">Quitar</button>
                  </form>
                )}
              </li>
            ))}
          </ul>
        )}
      </AdminCard>
    </div>
  );
}

async function KitsTab({ canEdit }: { canEdit: boolean }) {
  const kits = await prisma.rentalKit.findMany({ orderBy: [{ position: "asc" }, { nameEs: "asc" }], include: { _count: { select: { appointments: true } } } });
  return (
    <div className="space-y-4">
      <SectionHeader
        title="Kits «Decora tú mismo»"
        text="Kits de decoración que el cliente alquila por días y monta él mismo. Se reservan en la página /alquiler, que solo aparece en el menú cuando hay al menos un kit activo."
      />
      {kits.length === 0 && <EmptyState title="Aún no hay kits" text="Crea el primero abajo. Puedes dejarlo inactivo hasta tener fotos y precio." />}
      {kits.map((kit) => (
        <AdminCard key={kit.id}>
          <details>
            <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3">
              <span>
                <span className="font-serif text-lg text-ink dark:text-white">{kit.nameEs}</span>
                <span className="ml-2 text-xs text-muted dark:text-white/55">
                  {formatPrice(Number(kit.priceUsd))} por día · Depósito {formatPrice(Number(kit.depositUsd))} · {kit.quantity} disponibles · {kit._count.appointments} reservas
                </span>
              </span>
              <Badge tone={kit.active ? "success" : "neutral"}>{kit.active ? "Activo" : "Inactivo"}</Badge>
            </summary>
            {canEdit && <KitForm kit={kit} />}
          </details>
        </AdminCard>
      ))}
      {canEdit && (
        <AdminCard>
          <SectionHeader title="Nuevo kit" />
          <KitForm />
        </AdminCard>
      )}
    </div>
  );
}

type KitRow = Awaited<ReturnType<typeof prisma.rentalKit.findMany>>[number];

function KitForm({ kit }: { kit?: KitRow }) {
  return (
    <form action={saveRentalKitAction} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {kit && <input type="hidden" name="id" value={kit.id} />}
      <Field label="Nombre" className="sm:col-span-2"><Input name="nameEs" required minLength={2} maxLength={80} defaultValue={kit?.nameEs} /></Field>
      <Field label="Nombre en inglés (opcional)" className="sm:col-span-2"><Input name="nameEn" maxLength={80} defaultValue={kit?.nameEn ?? ""} /></Field>
      <Field label="Descripción" className="sm:col-span-2"><Textarea name="descriptionEs" maxLength={500} defaultValue={kit?.descriptionEs ?? ""} className="min-h-20" /></Field>
      <Field label="Qué incluye (una cosa por línea)" className="sm:col-span-2"><Textarea name="includesEs" maxLength={800} defaultValue={kit?.includesEs ?? ""} className="min-h-20" /></Field>
      <Field label="Foto (URL)" className="sm:col-span-2" hint="Sube la foto en Contenido › Medios y pega aquí su dirección."><Input name="imageUrl" maxLength={500} defaultValue={kit?.imageUrl ?? ""} /></Field>
      <Field label="Precio por día (USD)"><Input type="number" name="priceUsd" min={0} step="0.01" defaultValue={kit ? Number(kit.priceUsd) : 0} /></Field>
      <Field label="Depósito reembolsable (USD)"><Input type="number" name="depositUsd" min={0} step="0.01" defaultValue={kit ? Number(kit.depositUsd) : 0} /></Field>
      <Field label="Unidades disponibles"><Input type="number" name="quantity" min={1} max={50} defaultValue={kit?.quantity ?? 1} /></Field>
      <Field label="Orden"><Input type="number" name="position" min={0} max={99} defaultValue={kit?.position ?? 0} /></Field>
      <div className="flex items-end sm:col-span-2">
        <Checkbox name="active" label="Visible en la web (requiere precio)" defaultChecked={kit?.active ?? false} />
      </div>
      <FormActions><button className={buttonClass}>{kit ? "Guardar cambios" : "Crear kit"}</button></FormActions>
    </form>
  );
}

async function GoogleTab({ canEdit }: { canEdit: boolean }) {
  const settings = await getCalendarSettings();
  const configured = googleCalendarConfigured();
  const isConnected = Boolean(settings.refreshTokenEnc && configured);
  const pending = await prisma.appointment.count({ where: { googleSyncError: { not: null }, status: { notIn: ["CANCELLED"] } } });
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_1.2fr]">
      <AdminCard>
        <SectionHeader title="Estado de la conexión" />
        <div className="space-y-3 text-sm text-ink/75 dark:text-white/70">
          <p>
            <Badge tone={isConnected ? "success" : configured ? "warning" : "danger"}>
              {isConnected ? "Conectado" : configured ? "Sin conectar" : "Faltan credenciales"}
            </Badge>
          </p>
          {isConnected && (
            <p>
              Cuenta: <strong>{settings.email ?? "—"}</strong>
              {settings.connectedAt && <> · desde {formatCubaDate(new Date(settings.connectedAt), "es")}</>}
            </p>
          )}
          {settings.lastError && <Notice tone="error">Último error de Google: {settings.lastError}</Notice>}
          {pending > 0 && <Notice>{pending} citas esperan sincronizarse. Se reintenta solo cada hora.</Notice>}
          <p className="text-xs text-muted dark:text-white/55">
            Sin Google Calendar todo sigue funcionando: los clientes reservan, reciben su correo con la cita (archivo .ics) y el negocio recibe el aviso. Google añade el evento a tu calendario y envía la invitación al cliente.
          </p>
          {canEdit && (
            <div className="flex flex-wrap gap-2 pt-2">
              {configured && (
                <a href="/api/admin/google-calendar/start" className={buttonClass}>
                  {isConnected ? "Reconectar" : "Conectar Google Calendar"}
                </a>
              )}
              {isConnected && (
                <form action={disconnectCalendarAction}>
                  <button className={buttonGhostClass}>Desconectar</button>
                </form>
              )}
            </div>
          )}
        </div>
        {canEdit && isConnected && (
          <form action={saveCalendarIdAction} className="mt-5 space-y-2 border-t border-ink/8 pt-4 dark:border-white/10">
            <Field label="Calendario" hint="«primary» es el calendario principal. Para usar otro, copia su ID desde Google Calendar › Configuración del calendario.">
              <Input name="calendarId" defaultValue={settings.calendarId} maxLength={200} />
            </Field>
            <button className={buttonGhostClass}>Guardar calendario</button>
          </form>
        )}
      </AdminCard>

      <AdminCard>
        <SectionHeader title="Cómo prepararlo (una sola vez)" />
        <ol className="list-decimal space-y-2 pl-5 text-sm text-ink/75 dark:text-white/70">
          <li>En Google Cloud Console abre el proyecto del inicio de sesión con Google (o crea uno) y activa «Google Calendar API».</li>
          <li>
            En «Credenciales › ID de cliente OAuth» añade este URI de redirección autorizado:
            <code className="mt-1 block break-all rounded-lg bg-ink/5 px-2 py-1 text-xs dark:bg-white/10">{calendarRedirectUri()}</code>
          </li>
          <li>En «Pantalla de consentimiento» añade los permisos de Calendar y pulsa «Publicar app» para que la conexión no caduque a los 7 días.</li>
          <li>Si usas un cliente distinto al del inicio de sesión, pon GOOGLE_CALENDAR_CLIENT_ID y GOOGLE_CALENDAR_CLIENT_SECRET en las variables de entorno de Hostinger y vuelve a desplegar.</li>
          <li>Vuelve aquí y pulsa «Conectar Google Calendar» con la cuenta del negocio.</li>
        </ol>
      </AdminCard>
    </div>
  );
}
