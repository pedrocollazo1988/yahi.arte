import Link from "next/link";
import { ArrowRight, CalendarDays, CheckCircle2, MapPin, Plus, Route, Truck, UserPlus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, AdminTable, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { buttonClass, buttonGhostClass, Field, FormActions, Input, Notice, Select, Textarea } from "@/components/admin/forms";
import {
  assignOrderToRouteAction,
  deleteCourierAction,
  deleteDeliveryRouteAction,
  removeOrderFromRouteAction,
  saveCourierAction,
  saveDeliveryRouteAction,
  updateDeliveryRouteAction,
  updateRouteOrderAction
} from "@/app/admin/fase2-actions";

const today = () => new Date().toISOString().slice(0, 10);

export default async function DeliveriesPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("deliveries.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const params = await searchParams;

  const [routes, couriers, zones, unassigned, stats] = await Promise.all([
    prisma.deliveryRoute.findMany({
      orderBy: { date: "desc" },
      take: 30,
      include: {
        courier: true,
        zone: { include: { province: true, municipality: true } },
        orders: { orderBy: { position: "asc" }, include: { order: { include: { customer: true } } } }
      }
    }),
    prisma.courier.findMany({ orderBy: { name: "asc" } }),
    prisma.zone.findMany({ where: { active: true }, include: { province: true, municipality: true }, orderBy: { name: "asc" } }),
    prisma.order.findMany({
      where: { routeOrder: null, status: { notIn: ["CANCELLED", "DELIVERED", "RETURNED"] } },
      include: { customer: true, municipality: true },
      orderBy: { deliveryDate: "asc" },
      take: 60
    }),
    Promise.all([
      prisma.deliveryRoute.count(),
      prisma.deliveryRouteOrder.count(),
      prisma.deliveryRouteOrder.count({ where: { status: "delivered" } }),
      prisma.deliveryRouteOrder.count({ where: { incidentType: { not: null } } })
    ])
  ]);
  const [routeCount, assignedCount, deliveredCount, incidentCount] = stats;
  const dateLabel = (date: Date) => new Intl.DateTimeFormat(es ? "es-CU" : "en", { weekday: "short", day: "2-digit", month: "short" }).format(date);
  const timeLabel = (date: Date) => new Intl.DateTimeFormat(es ? "es-CU" : "en", { dateStyle: "medium" }).format(date);
  const zoneLabel = (zone: { name: string; province: { name: string }; municipality: { name: string } | null }) =>
    `${zone.municipality?.name ?? zone.province.name} · ${zone.name}`;

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Ventas" : "Sales"}
        title={es ? "Entregas y rutas" : "Deliveries & routes"}
        text={es ? "Organiza rutas por fecha y zona, asigna pedidos, confirma entregas y registra incidencias." : "Plan routes by date and zone, assign orders, confirm deliveries and log incidents."}
        actions={<Link href="/admin/pedidos" className={buttonGhostClass}>{es ? "Ver pedidos" : "View orders"} <ArrowRight className="h-3.5 w-3.5" /></Link>}
      />

      {params.saved && <div className="mb-4"><Notice tone="success">{es ? "Cambios guardados." : "Changes saved."}</Notice></div>}
      {params.error && <div className="mb-4"><Notice tone="error">{es ? "No se pudo completar la operación. Revisa los datos." : "The operation could not be completed. Check the data."}</Notice></div>}

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={es ? "Rutas" : "Routes"} value={String(routeCount)} icon={<Route className="h-4 w-4" />} />
        <StatCard label={es ? "Pedidos asignados" : "Assigned orders"} value={String(assignedCount)} icon={<Truck className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={es ? "Entregados" : "Delivered"} value={String(deliveredCount)} icon={<CheckCircle2 className="h-4 w-4" />} tone="success" />
        <StatCard label={es ? "Incidencias" : "Incidents"} value={String(incidentCount)} icon={<MapPin className="h-4 w-4" />} tone="warning" />
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <AdminCard>
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl">{es ? "Planificar una ruta" : "Plan a route"}</h2>
                <p className="mt-1 text-xs text-muted dark:text-white/55">{es ? "La misma fecha, mensajero y zona actualiza la ruta existente." : "The same date, courier and zone updates the existing route."}</p>
              </div>
              <CalendarDays className="h-5 w-5 text-copper" />
            </div>
            <form action={saveDeliveryRouteAction} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label={es ? "Fecha" : "Date"}><Input type="date" name="date" defaultValue={today()} required /></Field>
              <Field label={es ? "Mensajero" : "Courier"}>
                <Select name="courierId" required defaultValue="">
                  <option value="">{es ? "Seleccionar" : "Select"}</option>
                  {couriers.filter((courier) => courier.active).map((courier) => <option key={courier.id} value={courier.id}>{courier.name}</option>)}
                </Select>
              </Field>
              <Field label={es ? "Zona" : "Zone"} className="sm:col-span-2">
                <Select name="zoneId" required defaultValue="">
                  <option value="">{es ? "Seleccionar zona" : "Select zone"}</option>
                  {zones.map((zone) => <option key={zone.id} value={zone.id}>{zoneLabel(zone)} · {formatPrice(Number(zone.shippingFeeUsd))}</option>)}
                </Select>
              </Field>
              <Field label={es ? "Notas" : "Notes"} className="sm:col-span-2 lg:col-span-3"><Input name="notes" placeholder={es ? "Indicaciones de la ruta" : "Route instructions"} /></Field>
              <Field label={es ? "Estado" : "Status"}>
                <Select name="status" defaultValue="planned">
                  <option value="planned">{es ? "Planificada" : "Planned"}</option>
                  <option value="dispatched">{es ? "En ruta" : "Dispatched"}</option>
                  <option value="completed">{es ? "Completada" : "Completed"}</option>
                </Select>
              </Field>
              <div className="sm:col-span-2 lg:col-span-4"><FormActions><button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Guardar ruta" : "Save route"}</button></FormActions></div>
            </form>
          </AdminCard>

          {routes.length === 0 ? <EmptyState title={es ? "Aún no hay rutas" : "No routes yet"} text={es ? "Crea la primera ruta para agrupar entregas por zona y fecha." : "Create the first route to group deliveries by zone and date."} /> : (
            <div className="space-y-4">
              {routes.map((route) => (
                <AdminCard key={route.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-serif text-xl">{dateLabel(route.date)}</h2>
                        <StatusBadge status={route.status === "planned" ? "PENDING" : route.status === "completed" ? "DELIVERED" : route.status === "cancelled" ? "CANCELLED" : "OUT_FOR_DELIVERY"} locale={locale} />
                        <span className="rounded-full bg-ink/5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide dark:bg-white/10">{route.orders.length} {es ? "pedidos" : "orders"}</span>
                      </div>
                      <p className="mt-1 text-xs text-muted dark:text-white/55">{route.courier.name} · {zoneLabel(route.zone)} · {timeLabel(route.date)}</p>
                      {route.notes && <p className="mt-2 text-xs text-ink/60 dark:text-white/50">{route.notes}</p>}
                    </div>
                    <form action={deleteDeliveryRouteAction}>
                      <input type="hidden" name="id" value={route.id} />
                      <button type="submit" className="text-[11px] font-semibold text-red-600 hover:underline dark:text-red-300">{es ? "Eliminar ruta" : "Delete route"}</button>
                    </form>
                  </div>

                  <div className="mt-4 flex flex-wrap items-end gap-2">
                    <form action={updateDeliveryRouteAction} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="id" value={route.id} />
                      <Field label={es ? "Estado de la ruta" : "Route status"}>
                        <Select name="status" defaultValue={route.status} className="w-40">
                          <option value="planned">{es ? "Planificada" : "Planned"}</option>
                          <option value="dispatched">{es ? "En ruta" : "Dispatched"}</option>
                          <option value="completed">{es ? "Completada" : "Completed"}</option>
                          <option value="cancelled">{es ? "Cancelada" : "Cancelled"}</option>
                        </Select>
                      </Field>
                      <Field label={es ? "Notas" : "Notes"}><Input name="notes" defaultValue={route.notes ?? ""} className="w-56" /></Field>
                      <button type="submit" className={buttonGhostClass}>{es ? "Actualizar" : "Update"}</button>
                    </form>
                    <form action={assignOrderToRouteAction} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="routeId" value={route.id} />
                      <Field label={es ? "Añadir pedido" : "Add order"}>
                        <Select name="orderId" required defaultValue="" className="w-64">
                          <option value="">{es ? "Pedido sin ruta" : "Unassigned order"}</option>
                          {unassigned.map((order) => <option key={order.id} value={order.id}>{order.code} · {order.customer?.name ?? order.buyerName} · {order.municipality?.name ?? "—"}</option>)}
                        </Select>
                      </Field>
                      <button type="submit" className={buttonGhostClass}><Plus className="h-3.5 w-3.5" /> {es ? "Asignar" : "Assign"}</button>
                    </form>
                  </div>

                  {route.orders.length === 0 ? <p className="mt-4 rounded-xl border border-dashed border-ink/15 px-3 py-4 text-xs text-muted dark:border-white/15 dark:text-white/55">{es ? "Todavía no hay pedidos en esta ruta." : "No orders on this route yet."}</p> : (
                    <div className="mt-4 overflow-x-auto">
                      <AdminTable>
                        <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
                          <tr><th className="px-3 py-2">#</th><th className="px-3 py-2">{es ? "Pedido" : "Order"}</th><th className="px-3 py-2">{es ? "Cliente" : "Customer"}</th><th className="px-3 py-2">{es ? "Estado" : "Status"}</th><th className="px-3 py-2 text-right">{es ? "Total" : "Total"}</th><th className="px-3 py-2">{es ? "Acciones" : "Actions"}</th></tr>
                        </thead>
                        <tbody className="divide-y divide-ink/5 dark:divide-white/5">
                          {route.orders.map((entry) => (
                            <tr key={entry.id}>
                              <td className="px-3 py-2 text-xs text-muted">{entry.position + 1}</td>
                              <td className="px-3 py-2"><Link href={`/admin/pedidos/${entry.order.id}`} className="font-semibold text-copper hover:underline">{entry.order.code}</Link><p className="text-[11px] text-muted dark:text-white/50">{entry.order.address ?? "—"}</p></td>
                              <td className="px-3 py-2 text-xs">{entry.order.customer?.name ?? entry.order.buyerName}<p className="text-[11px] text-muted dark:text-white/50">{entry.order.buyerPhone}</p></td>
                              <td className="px-3 py-2 text-xs">
                                <StatusBadge status={entry.status === "delivered" ? "DELIVERED" : entry.status === "failed" ? "RETURNED" : entry.status === "rescheduled" ? "PENDING" : "OUT_FOR_DELIVERY"} locale={locale} />
                                {entry.incidentType && <p className="mt-1 text-[10px] text-red-600">{entry.incidentType}</p>}
                              </td>
                              <td className="px-3 py-2 text-right text-xs font-semibold">{formatPrice(Number(entry.order.totalUsd))}</td>
                              <td className="px-3 py-2">
                                <details className="relative">
                                  <summary className="cursor-pointer list-none rounded-full border border-ink/10 px-2 py-1 text-[10px] font-semibold dark:border-white/10">{es ? "Gestionar" : "Manage"}</summary>
                                  <div className="mt-2 min-w-64 rounded-xl border border-ink/10 bg-white p-3 shadow-lg dark:border-white/10 dark:bg-night-raised">
                                    <form action={updateRouteOrderAction} className="space-y-2">
                                      <input type="hidden" name="id" value={entry.id} />
                                      <Field label={es ? "Resultado" : "Result"}>
                                        <Select name="status" defaultValue={entry.status}>
                                          <option value="pending">{es ? "Pendiente" : "Pending"}</option>
                                          <option value="delivered">{es ? "Entregado" : "Delivered"}</option>
                                          <option value="failed">{es ? "Fallido" : "Failed"}</option>
                                          <option value="rescheduled">{es ? "Reprogramar" : "Reschedule"}</option>
                                        </Select>
                                      </Field>
                                      <Field label={es ? "Fecha nueva" : "New date"}><Input type="date" name="rescheduledTo" defaultValue={entry.rescheduledTo ? entry.rescheduledTo.toISOString().slice(0, 10) : ""} /></Field>
                                      <Field label={es ? "Comprobante (URL)" : "Proof (URL)"}><Input name="proofUrl" defaultValue={entry.proofUrl ?? ""} placeholder="https://…" /></Field>
                                      <Field label={es ? "Firma (URL)" : "Signature (URL)"}><Input name="signatureUrl" defaultValue={entry.signatureUrl ?? ""} placeholder="https://…" /></Field>
                                      <Field label={es ? "Incidencia" : "Incident"}><Input name="incidentType" defaultValue={entry.incidentType ?? ""} placeholder={es ? "No estaba, dirección…" : "Not home, address…"} /></Field>
                                      <Field label={es ? "Detalle" : "Detail"}><Textarea name="incidentNote" defaultValue={entry.incidentNote ?? ""} className="min-h-16" /></Field>
                                      <button type="submit" className={buttonClass}>{es ? "Guardar" : "Save"}</button>
                                    </form>
                                    <form action={removeOrderFromRouteAction} className="mt-2">
                                      <input type="hidden" name="id" value={entry.id} />
                                      <button type="submit" className="text-[11px] font-semibold text-red-600">{es ? "Quitar de la ruta" : "Remove from route"}</button>
                                    </form>
                                  </div>
                                </details>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </AdminTable>
                    </div>
                  )}
                </AdminCard>
              ))}
            </div>
          )}
        </div>

        <aside className="space-y-5">
          <AdminCard>
            <div className="mb-4 flex items-center justify-between"><h2 className="font-serif text-xl">{es ? "Mensajeros" : "Couriers"}</h2><UserPlus className="h-4 w-4 text-copper" /></div>
            <form action={saveCourierAction} className="space-y-3">
              <Field label={es ? "Nombre" : "Name"}><Input name="name" required placeholder={es ? "Nombre del mensajero" : "Courier name"} /></Field>
              <Field label={es ? "Teléfono" : "Phone"}><Input name="phone" placeholder="+53…" /></Field>
              <Field label={es ? "Costo por entrega (USD)" : "Cost per delivery (USD)"}><Input name="cost" type="number" min="0" step="0.01" defaultValue="0" /></Field>
              <button type="submit" className={buttonClass}><Plus className="h-4 w-4" /> {es ? "Añadir mensajero" : "Add courier"}</button>
            </form>
            <div className="mt-4 divide-y divide-ink/5 dark:divide-white/5">
              {couriers.map((courier) => (
                <div key={courier.id} className="py-2 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div><p className="font-medium">{courier.name}</p><p className="text-[11px] text-muted dark:text-white/50">{courier.phone ?? "—"} · {formatPrice(Number(courier.costPerDeliveryUsd))}</p></div>
                    <div className="flex items-center gap-2">
                      <details className="relative">
                        <summary className="cursor-pointer list-none text-[10px] font-semibold text-copper">{es ? "Editar" : "Edit"}</summary>
                        <div className="absolute right-0 z-20 mt-2 w-64 rounded-xl border border-ink/10 bg-white p-3 shadow-lg dark:border-white/10 dark:bg-night-raised">
                          <form action={saveCourierAction} className="space-y-2">
                            <input type="hidden" name="id" value={courier.id} />
                            <Field label={es ? "Nombre" : "Name"}><Input name="name" defaultValue={courier.name} required /></Field>
                            <Field label={es ? "Teléfono" : "Phone"}><Input name="phone" defaultValue={courier.phone ?? ""} /></Field>
                            <Field label={es ? "Costo por entrega" : "Cost per delivery"}><Input name="cost" type="number" min="0" step="0.01" defaultValue={Number(courier.costPerDeliveryUsd)} /></Field>
                            <button type="submit" className={buttonGhostClass}>{es ? "Guardar" : "Save"}</button>
                          </form>
                        </div>
                      </details>
                      <form action={deleteCourierAction}><input type="hidden" name="id" value={courier.id} /><button className="text-[10px] text-red-600" type="submit">{es ? "Borrar" : "Delete"}</button></form>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{es ? "Pedidos sin ruta" : "Unassigned orders"}</h2>
            <p className="mt-1 text-xs text-muted dark:text-white/55">{es ? "Asigna desde cada ruta usando el selector." : "Assign from each route with the selector."}</p>
            <div className="mt-3 max-h-80 space-y-2 overflow-y-auto">
              {unassigned.length === 0 ? <p className="text-xs text-muted dark:text-white/50">{es ? "Todo asignado." : "Everything assigned."}</p> : unassigned.map((order) => (
                <Link key={order.id} href={`/admin/pedidos/${order.id}`} className="flex items-center justify-between gap-2 rounded-xl bg-ivory px-3 py-2 text-xs hover:bg-copper/5 dark:bg-white/5">
                  <span><span className="font-semibold">{order.code}</span><span className="block text-[10px] text-muted dark:text-white/50">{order.customer?.name ?? order.buyerName} · {order.municipality?.name ?? "—"}</span></span>
                  <span className="text-[10px] text-muted">{order.deliveryDate ? order.deliveryDate.toISOString().slice(0, 10) : "—"}</span>
                </Link>
              ))}
            </div>
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}
