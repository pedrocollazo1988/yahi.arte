import Link from "next/link";
import { CalendarClock, CalendarDays, Newspaper, Package } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { AdminPageHeader, AdminTable, Badge, EmptyState, StatCard } from "@/components/admin/ui";
import { buttonGhostClass } from "@/components/admin/forms";
import { formatPrice } from "@/lib/utils";

const formatDate = (value: Date | null, locale: "es" | "en") =>
  value ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en-US", { dateStyle: "medium", timeStyle: "short" }).format(value) : "—";

export default async function AgendaPage() {
  await requirePermission("content.view");
  const locale = await getAdminLocale();
  const es = locale === "es";
  const now = new Date();

  const [posts, events, orders] = await Promise.all([
    prisma.post.findMany({ where: { status: "published", publishedAt: { gte: now } }, orderBy: { publishedAt: "asc" }, take: 12 }),
    prisma.eventRequest.findMany({ where: { eventDate: { gte: now }, status: { notIn: ["COMPLETED", "LOST"] } }, orderBy: { eventDate: "asc" }, take: 12 }),
    prisma.order.findMany({ where: { deliveryDate: { gte: now }, status: { notIn: ["CANCELLED", "DELIVERED", "RETURNED"] } }, orderBy: { deliveryDate: "asc" }, take: 12 })
  ]);

  const items = [
    ...events.map((event) => ({
      id: `event-${event.id}`,
      date: event.eventDate,
      type: es ? "Evento" : "Event",
      title: `${event.contactName} · ${event.eventType}`,
      detail: event.place,
      status: event.status as string,
      href: `/admin/eventos/${event.id}`,
      icon: CalendarDays
    })),
    ...orders.map((order) => ({
      id: `order-${order.id}`,
      date: order.deliveryDate,
      type: es ? "Entrega" : "Delivery",
      title: `${order.code} · ${order.recipientName ?? order.buyerName ?? ""}`,
      detail: formatPrice(Number(order.totalUsd)),
      status: order.status as string,
      href: `/admin/pedidos/${order.id}`,
      icon: Package
    })),
    ...posts.map((post) => ({
      id: `post-${post.id}`,
      date: post.publishedAt,
      type: es ? "Blog" : "Blog",
      title: post.title,
      detail: post.category ?? "Blog",
      status: "SCHEDULED",
      href: `/admin/contenido?tab=blog&edit=${post.id}`,
      icon: Newspaper
    }))
  ].sort((a, b) => (a.date?.getTime() ?? 0) - (b.date?.getTime() ?? 0));

  return (
    <div>
      <AdminPageHeader
        eyebrow={es ? "Contenido" : "Content"}
        title={es ? "Agenda editorial y de eventos" : "Editorial and event calendar"}
        text={es ? "Próximos eventos, entregas y artículos programados en un solo lugar." : "Upcoming events, deliveries and scheduled posts in one place."}
        actions={<Link href="/admin/contenido?tab=blog&new=1" className={buttonGhostClass}><CalendarClock className="h-3.5 w-3.5" /> {es ? "Programar artículo" : "Schedule post"}</Link>}
      />

      <section className="mb-5 grid gap-3 sm:grid-cols-3">
        <StatCard label={es ? "Eventos próximos" : "Upcoming events"} value={String(events.length)} icon={<CalendarDays className="h-4 w-4" />} />
        <StatCard label={es ? "Entregas próximas" : "Upcoming deliveries"} value={String(orders.length)} icon={<Package className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={es ? "Artículos programados" : "Scheduled posts"} value={String(posts.length)} icon={<Newspaper className="h-4 w-4" />} tone="success" />
      </section>

      {items.length === 0 ? <EmptyState title={es ? "Nada programado" : "Nothing scheduled"} text={es ? "Cuando programes un artículo, evento o entrega aparecerá aquí." : "When you schedule a post, event or delivery it will appear here."} /> : (
        <AdminTable>
          <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
            <tr><th className="px-4 py-3">{es ? "Fecha" : "Date"}</th><th className="px-4 py-3">{es ? "Tipo" : "Type"}</th><th className="px-4 py-3">{es ? "Detalle" : "Detail"}</th><th className="px-4 py-3">{es ? "Estado" : "Status"}</th><th className="px-4 py-3 text-right">{es ? "Abrir" : "Open"}</th></tr>
          </thead>
          <tbody className="divide-y divide-ink/5 dark:divide-white/5">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <tr key={item.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3 text-xs font-semibold">{formatDate(item.date, locale)}</td>
                  <td className="px-4 py-3 text-xs"><span className="inline-flex items-center gap-1.5"><Icon className="h-3.5 w-3.5 text-copper" />{item.type}</span></td>
                  <td className="px-4 py-3"><p className="font-medium text-ink dark:text-white">{item.title}</p><p className="text-[11px] text-muted dark:text-white/50">{item.detail}</p></td>
                  <td className="px-4 py-3"><Badge tone={item.status === "SCHEDULED" ? "info" : item.status === "CONFIRMED" ? "success" : "warning"}>{item.status}</Badge></td>
                  <td className="px-4 py-3 text-right"><Link href={item.href} className="text-[11px] font-semibold text-copper">{es ? "Abrir" : "Open"}</Link></td>
                </tr>
              );
            })}
          </tbody>
        </AdminTable>
      )}
    </div>
  );
}
