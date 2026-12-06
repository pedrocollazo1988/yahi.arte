import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  MessageCircle,
  Package,
  Plus,
  ShoppingBag,
  TrendingUp,
  Truck,
  Users,
  Wallet
} from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { AdminCard, AdminPageHeader, EmptyState, StatCard, StatusBadge } from "@/components/admin/ui";
import { DashboardCustomizer } from "@/components/admin/dashboard-customizer";
import { statusLabel } from "@/lib/status-labels";

type Range = "today" | "7d" | "30d" | "month";

const startOfDay = (date: Date) => {
  const value = new Date(date);
  value.setHours(0, 0, 0, 0);
  return value;
};

const addDays = (date: Date, days: number) => {
  const value = new Date(date);
  value.setDate(value.getDate() + days);
  return value;
};

const dayKey = (date: Date) => date.toISOString().slice(0, 10);

export default async function DashboardPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const auth = await requirePermission("dashboard.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const range = (["today", "7d", "30d", "month"].includes(params.range ?? "") ? params.range : "7d") as Range;

  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = addDays(todayStart, 1);
  const weekStart = addDays(todayStart, -6);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const rangeStart = range === "today" ? todayStart : range === "30d" ? addDays(todayStart, -29) : range === "month" ? monthStart : weekStart;
  const paid = { paymentStatus: "PAID" as const, status: { not: "CANCELLED" as const } };

  const [
    todaySales,
    weekSales,
    monthSales,
    newOrders,
    reviewPayments,
    newEvents,
    pendingDeposits,
    avgTicket,
    totalOrders,
    paidOrders,
    lowStock,
    outOfStock,
    oldRequests,
    expiringQuotes,
    duePayments,
    errors,
    deliveriesToday,
    eventsToday,
    tasks,
    recentOrders,
    paidForChart,
    topItems,
    funnelRows,
    upcomingOrders,
    upcomingEvents
  ] = await Promise.all([
    prisma.order.aggregate({ _sum: { totalUsd: true }, where: { ...paid, createdAt: { gte: todayStart } } }),
    prisma.order.aggregate({ _sum: { totalUsd: true }, where: { ...paid, createdAt: { gte: weekStart } } }),
    prisma.order.aggregate({ _sum: { totalUsd: true }, where: { ...paid, createdAt: { gte: monthStart } } }),
    prisma.order.count({ where: { status: { in: ["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW"] } } }),
    prisma.order.count({ where: { paymentStatus: "REVIEW" } }),
    prisma.eventRequest.count({ where: { status: "NEW" } }),
    prisma.eventPayment.aggregate({ _sum: { amountUsd: true }, where: { status: "pending" } }),
    prisma.order.aggregate({ _avg: { totalUsd: true }, where: paid }),
    prisma.order.count(),
    prisma.order.count({ where: { paymentStatus: "PAID" } }),
    prisma.product.findMany({ where: { status: "ACTIVE", stock: { lte: 8 } }, orderBy: { stock: "asc" }, take: 5 }),
    prisma.product.count({ where: { status: "ACTIVE", stock: 0 } }),
    prisma.eventRequest.count({ where: { status: "NEW", createdAt: { lt: addDays(now, -2) } } }),
    prisma.quote.count({ where: { status: "SENT", validUntil: { lte: addDays(now, 3) } } }),
    prisma.eventPayment.count({ where: { status: "pending", dueDate: { lte: addDays(now, 3) } } }),
    prisma.errorLog.count({ where: { resolvedAt: null } }),
    prisma.order.findMany({ where: { deliveryDate: { gte: todayStart, lt: todayEnd }, status: { not: "CANCELLED" } }, include: { customer: true, municipality: true, slot: true }, orderBy: { createdAt: "asc" } }),
    prisma.event.findMany({ where: { date: { gte: todayStart, lt: todayEnd } }, include: { request: true, customer: true }, orderBy: { startTime: "asc" } }),
    prisma.task.findMany({ where: { assigneeId: auth.user.id, status: { in: ["TODO", "IN_PROGRESS"] } }, orderBy: [{ priority: "desc" }, { dueAt: "asc" }], take: 5 }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 5, include: { customer: true } }),
    prisma.order.findMany({ where: { ...paid, createdAt: { gte: addDays(todayStart, -6) } }, select: { totalUsd: true, createdAt: true } }),
    prisma.orderItem.findMany({ where: { order: { paymentStatus: "PAID", createdAt: { gte: monthStart } } }, include: { product: { include: { category: true } } }, take: 300 }),
    prisma.eventRequest.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.order.findMany({ where: { deliveryDate: { gte: todayStart, lt: addDays(todayStart, 14) }, status: { not: "CANCELLED" } }, include: { customer: true }, orderBy: { deliveryDate: "asc" } }),
    prisma.event.findMany({ where: { date: { gte: todayStart, lt: addDays(todayStart, 14) } }, include: { request: true }, orderBy: { date: "asc" } })
  ]);

  const conversion = totalOrders > 0 ? (paidOrders / totalOrders) * 100 : 0;
  const daily = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(todayStart, index - 6);
    const key = dayKey(date);
    return { date, total: paidForChart.filter((order) => dayKey(order.createdAt) === key).reduce((sum, order) => sum + Number(order.totalUsd), 0) };
  });
  const maxDaily = Math.max(1, ...daily.map((day) => day.total));

  const productMap = new Map<string, { name: string; quantity: number; revenue: number }>();
  const categoryMap = new Map<string, number>();
  for (const item of topItems) {
    const current = productMap.get(item.name) ?? { name: item.name, quantity: 0, revenue: 0 };
    current.quantity += item.quantity;
    current.revenue += Number(item.unitPriceUsd) * item.quantity;
    productMap.set(item.name, current);
    if (item.product?.category) {
      const category = locale === "es" ? item.product.category.nameEs : item.product.category.nameEn;
      categoryMap.set(category, (categoryMap.get(category) ?? 0) + Number(item.unitPriceUsd) * item.quantity);
    }
  }
  const topProducts = [...productMap.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 5);
  const categories = [...categoryMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const funnel = new Map<string, number>(funnelRows.map((row) => [row.status as string, row._count._all] as [string, number]));
  const funnelOrder = ["NEW", "CONTACTED", "QUOTE_SENT", "DEPOSIT_RECEIVED", "CONFIRMED", "COMPLETED", "LOST"];
  const maxFunnel = Math.max(1, ...funnelOrder.map((status) => funnel.get(status) ?? 0));

  const calendar = Array.from({ length: 14 }, (_, index) => {
    const date = addDays(todayStart, index);
    const key = dayKey(date);
    return {
      date,
      orders: upcomingOrders.filter((order) => order.deliveryDate && dayKey(order.deliveryDate) === key),
      events: upcomingEvents.filter((event) => dayKey(event.date) === key)
    };
  });

  const dateLabel = (date: Date) => new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { day: "2-digit", month: "short" }).format(date);
  const rangeLinks: Array<{ value: Range; label: string }> = [
    { value: "today", label: adminT(locale, "common.today") },
    { value: "7d", label: "7 días" },
    { value: "30d", label: "30 días" },
    { value: "month", label: adminT(locale, "common.month") }
  ];

  const alerts = [
    lowStock.length > 0 ? { href: "/admin/productos?stock=low", icon: Package, text: `${lowStock.length} ${adminT(locale, "dashboard.lowStock").toLowerCase()}`, tone: "text-amber-700 dark:text-amber-300" } : null,
    outOfStock > 0 ? { href: "/admin/productos?stock=out", icon: AlertTriangle, text: `${outOfStock} ${adminT(locale, "dashboard.outOfStock").toLowerCase()}`, tone: "text-red-600" } : null,
    oldRequests > 0 ? { href: "/admin/eventos?status=NEW", icon: Clock, text: `${oldRequests} ${adminT(locale, "dashboard.unanswered").toLowerCase()}`, tone: "text-amber-700 dark:text-amber-300" } : null,
    expiringQuotes > 0 ? { href: "/admin/eventos", icon: FileIcon, text: `${expiringQuotes} presupuestos por vencer`, tone: "text-copper" } : null,
    duePayments > 0 ? { href: "/admin/eventos", icon: Wallet, text: `${duePayments} anticipos por vencer`, tone: "text-amber-700 dark:text-amber-300" } : null,
    errors > 0 ? { href: "/admin/sistema", icon: AlertTriangle, text: `${errors} errores recientes`, tone: "text-red-600" } : null
  ].filter(Boolean) as Array<{ href: string; icon: typeof Package; text: string; tone: string }>;

  return (
    <div>
      <AdminPageHeader
        eyebrow={`Yahi@rte · ${auth.user.role.nameEs}`}
        title={`${adminT(locale, "dashboard.title")}, ${auth.user.name.split(" ")[0]}`}
        text={adminT(locale, "dashboard.subtitle")}
        actions={
          <>
            <div className="flex rounded-full border border-ink/10 bg-white p-1 dark:border-white/10 dark:bg-white/5">
              {rangeLinks.map((item) => (
                <Link key={item.value} href={`/admin?range=${item.value}`} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${range === item.value ? "bg-copper-solid text-white" : "text-ink/55 dark:text-white/50"}`}>
                  {item.label}
                </Link>
              ))}
            </div>
            <DashboardCustomizer />
          </>
        }
      />

      <section id="dashboard-stats" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label={adminT(locale, "dashboard.salesToday")} value={formatPrice(Number(todaySales._sum.totalUsd ?? 0))} hint={adminT(locale, "common.demo")} icon={<TrendingUp className="h-4 w-4" />} />
        <StatCard label={adminT(locale, "dashboard.salesWeek")} value={formatPrice(Number(weekSales._sum.totalUsd ?? 0))} icon={<TrendingUp className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={adminT(locale, "dashboard.salesMonth")} value={formatPrice(Number(monthSales._sum.totalUsd ?? 0))} icon={<Wallet className="h-4 w-4" />} tone="copper" />
        <StatCard label={adminT(locale, "dashboard.newOrders")} value={String(newOrders)} hint={`${reviewPayments} ${adminT(locale, "dashboard.paymentReview").toLowerCase()}`} icon={<ShoppingBag className="h-4 w-4" />} tone="copper" />
        <StatCard label={adminT(locale, "dashboard.newEvents")} value={String(newEvents)} hint={adminT(locale, "dashboard.pendingDeposits") + ": " + formatPrice(Number(pendingDeposits._sum.amountUsd ?? 0))} icon={<CalendarDays className="h-4 w-4" />} tone="copper" />
        <StatCard label={adminT(locale, "dashboard.avgTicket")} value={formatPrice(Number(avgTicket._avg.totalUsd ?? 0))} icon={<CreditCard className="h-4 w-4" />} tone="copper-deep" />
        <StatCard label={adminT(locale, "dashboard.conversion")} value={`${conversion.toFixed(1)}%`} hint={locale === "es" ? "Pedidos pagados / total" : "Paid orders / total"} icon={<CheckCircle2 className="h-4 w-4" />} tone="copper" />
        <StatCard label={adminT(locale, "dashboard.tasks")} value={String(tasks.length)} hint={locale === "es" ? "Asignadas a ti" : "Assigned to you"} icon={<Clock className="h-4 w-4" />} tone="copper" />
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-5">
          <section id="dashboard-today" className="grid gap-5 md:grid-cols-2">
            <AdminCard>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl">{adminT(locale, "dashboard.deliveries")}</h2>
                <Link href="/admin/entregas" className="text-[11px] font-semibold text-copper">{adminT(locale, "common.viewAll")}</Link>
              </div>
              <div className="mt-4 space-y-3">
                {deliveriesToday.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{adminT(locale, "common.noResults")}</p> : deliveriesToday.map((order) => (
                  <Link key={order.id} href={`/admin/pedidos/${order.id}`} className="flex items-start justify-between gap-3 rounded-xl border border-ink/8 p-3 text-sm hover:border-copper/30 dark:border-white/10">
                    <div>
                      <p className="font-medium">{order.code} · {order.customer?.name ?? order.buyerName}</p>
                      <p className="text-[11px] text-muted dark:text-white/55">{order.municipality?.name ?? "—"} · {order.slot?.name ?? "—"}</p>
                    </div>
                    <StatusBadge status={order.status} locale={locale} />
                  </Link>
                ))}
              </div>
            </AdminCard>

            <AdminCard>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl">{adminT(locale, "dashboard.eventsToday")}</h2>
                <Link href="/admin/eventos" className="text-[11px] font-semibold text-copper">{adminT(locale, "common.viewAll")}</Link>
              </div>
              <div className="mt-4 space-y-3">
                {eventsToday.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{adminT(locale, "common.noResults")}</p> : eventsToday.map((event) => (
                  <Link key={event.id} href="/admin/eventos" className="flex items-start justify-between gap-3 rounded-xl border border-ink/8 p-3 text-sm hover:border-copper/30 dark:border-white/10">
                    <div>
                      <p className="font-medium">{event.request.contactName}</p>
                      <p className="text-[11px] text-muted dark:text-white/55">{event.venue} · {event.startTime ?? "—"}</p>
                    </div>
                    <StatusBadge status={event.status.toUpperCase()} locale={locale} />
                  </Link>
                ))}
              </div>
            </AdminCard>
          </section>

          <section id="dashboard-charts" className="grid gap-5 lg:grid-cols-2">
            <AdminCard>
              <h2 className="font-serif text-xl">{adminT(locale, "dashboard.salesChart")}</h2>
              <div className="mt-6 flex h-44 items-end gap-2">
                {daily.map((day) => (
                  <div key={dayKey(day.date)} className="flex flex-1 flex-col items-center gap-2">
                    <div className="flex w-full flex-1 items-end">
                      <div className="w-full rounded-t-lg bg-gradient-to-t from-copper to-copper/30" style={{ height: `${Math.max(4, (day.total / maxDaily) * 100)}%` }} title={formatPrice(day.total)} />
                    </div>
                    <span className="text-[9px] text-muted dark:text-white/50">{dateLabel(day.date)}</span>
                  </div>
                ))}
              </div>
            </AdminCard>

            <AdminCard>
              <h2 className="font-serif text-xl">{adminT(locale, "dashboard.topProducts")}</h2>
              <div className="mt-4 space-y-3">
                {topProducts.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{adminT(locale, "common.noResults")}</p> : topProducts.map((product, index) => (
                  <div key={product.name} className="flex items-center gap-3">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-copper/10 text-[10px] font-bold text-copper">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{product.name}</p>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-ink/5 dark:bg-white/10">
                        <div className="h-full rounded-full bg-copper-solid" style={{ width: `${(product.quantity / topProducts[0].quantity) * 100}%` }} />
                      </div>
                    </div>
                    <span className="text-xs text-muted dark:text-white/55">{product.quantity}</span>
                  </div>
                ))}
              </div>
            </AdminCard>

            <AdminCard>
              <h2 className="font-serif text-xl">{locale === "es" ? "Ventas por categoría" : "Sales by category"}</h2>
              <div className="mt-4 space-y-3">
                {categories.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{adminT(locale, "common.noResults")}</p> : categories.map(([name, total]) => (
                  <div key={name} className="flex items-center justify-between text-sm">
                    <span className="capitalize text-ink/70 dark:text-white/65">{name}</span>
                    <span className="font-medium">{formatPrice(total)}</span>
                  </div>
                ))}
              </div>
            </AdminCard>

            <AdminCard>
              <h2 className="font-serif text-xl">{locale === "es" ? "Embudo de eventos" : "Event funnel"}</h2>
              <div className="mt-4 space-y-2.5">
                {funnelOrder.map((status) => (
                  <div key={status} className="flex items-center gap-3">
                    <span className="w-28 text-[10px] uppercase tracking-wide text-muted dark:text-white/55">{statusLabel(status, locale)}</span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/5 dark:bg-white/10">
                      <div className="h-full rounded-full bg-copper" style={{ width: `${((funnel.get(status) ?? 0) / maxFunnel) * 100}%` }} />
                    </div>
                    <span className="w-6 text-right text-xs">{funnel.get(status) ?? 0}</span>
                  </div>
                ))}
              </div>
            </AdminCard>
          </section>

          <section id="dashboard-calendar">
            <AdminCard>
              <h2 className="font-serif text-xl">{adminT(locale, "dashboard.calendar")}</h2>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {calendar.map((day) => (
                  <div key={dayKey(day.date)} className="rounded-xl border border-ink/8 p-3 dark:border-white/10">
                    <p className="text-[10px] font-semibold uppercase tracking-wide text-copper">{dateLabel(day.date)}</p>
                    {day.orders.length === 0 && day.events.length === 0 ? (
                      <p className="mt-2 text-[11px] text-muted dark:text-white/50">—</p>
                    ) : (
                      <div className="mt-2 space-y-1 text-[11px]">
                        {day.orders.map((order) => <p key={order.id} className="truncate text-ink/65 dark:text-white/55">📦 {order.code} · {order.customer?.name ?? order.buyerName}</p>)}
                        {day.events.map((event) => <p key={event.id} className="truncate text-ink/65 dark:text-white/55">✨ {event.request.contactName}</p>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </AdminCard>
          </section>
        </div>

        <aside className="space-y-5">
          <section id="dashboard-alerts">
            <AdminCard>
              <h2 className="font-serif text-xl">{adminT(locale, "dashboard.alerts")}</h2>
              <div className="mt-4 space-y-2">
                {alerts.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{adminT(locale, "dashboard.noAlerts")}</p> : alerts.map((alert) => {
                  const Icon = alert.icon;
                  return (
                    <Link key={alert.text} href={alert.href} className="flex items-center gap-3 rounded-xl border border-ink/8 px-3 py-2.5 text-sm hover:border-copper/30 dark:border-white/10">
                      <Icon className={`h-4 w-4 ${alert.tone}`} />
                      <span className="flex-1 text-ink/70 dark:text-white/65">{alert.text}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-muted dark:text-white/50" />
                    </Link>
                  );
                })}
              </div>
            </AdminCard>
          </section>

          <section id="dashboard-tasks">
            <AdminCard>
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-xl">{adminT(locale, "dashboard.tasks")}</h2>
                <Link href="/admin/tareas" className="text-[11px] font-semibold text-copper">{adminT(locale, "common.viewAll")}</Link>
              </div>
              <div className="mt-4 space-y-2">
                {tasks.length === 0 ? <p className="text-sm text-muted dark:text-white/55">{adminT(locale, "common.noResults")}</p> : tasks.map((task) => (
                  <div key={task.id} className="rounded-xl border border-ink/8 p-3 dark:border-white/10">
                    <p className="text-sm font-medium">{task.title}</p>
                    <p className="mt-1 text-[11px] text-muted dark:text-white/55">{task.dueAt ? dateLabel(task.dueAt) : "—"} · {task.priority}</p>
                  </div>
                ))}
              </div>
            </AdminCard>
          </section>

          <AdminCard>
            <h2 className="font-serif text-xl">{adminT(locale, "dashboard.quickActions")}</h2>
            <div className="mt-4 grid gap-2">
              {[
                ["/admin/pedidos/nuevo", adminT(locale, "orders.new"), Plus],
                ["/admin/eventos", adminT(locale, "events.new"), CalendarDays],
                ["/admin/productos/nuevo", adminT(locale, "nav.products"), Package],
                ["/admin/clientes", adminT(locale, "nav.customers"), Users]
              ].map(([href, label, Icon]) => {
                const IconComponent = Icon as typeof Plus;
                return (
                  <Link key={String(href)} href={String(href)} className="flex items-center gap-3 rounded-xl border border-ink/8 px-3 py-2.5 text-sm hover:border-copper/30 dark:border-white/10">
                    <IconComponent className="h-4 w-4 text-copper" /> {String(label)}
                  </Link>
                );
              })}
            </div>
          </AdminCard>

          <AdminCard>
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl">{locale === "es" ? "Últimos pedidos" : "Latest orders"}</h2>
              <Link href="/admin/pedidos" className="text-[11px] font-semibold text-copper">{adminT(locale, "common.viewAll")}</Link>
            </div>
            <div className="mt-4 space-y-2">
              {recentOrders.length === 0 ? <EmptyState title={adminT(locale, "common.noResults")} /> : recentOrders.map((order) => (
                <Link key={order.id} href={`/admin/pedidos/${order.id}`} className="flex items-center justify-between gap-2 rounded-xl border border-ink/8 px-3 py-2.5 text-sm hover:border-copper/30 dark:border-white/10">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{order.code}</p>
                    <p className="truncate text-[11px] text-muted dark:text-white/55">{order.customer?.name ?? order.buyerName}</p>
                  </div>
                  <span className="text-xs font-semibold text-copper">{formatPrice(Number(order.totalUsd))}</span>
                </Link>
              ))}
            </div>
          </AdminCard>

          <AdminCard className="bg-copper/8">
            <MessageCircle className="h-5 w-5 text-copper" />
            <p className="mt-3 font-serif text-xl">{locale === "es" ? "¿Necesitas ayuda?" : "Need help?"}</p>
            <p className="mt-1 text-xs leading-5 text-muted dark:text-white/50">{locale === "es" ? "El manual del panel y las guías cortas están en Ayuda." : "The panel manual and short guides are in Help."}</p>
            <Link href="/admin/ayuda" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-copper">{adminT(locale, "common.help")} <ArrowRight className="h-3 w-3" /></Link>
          </AdminCard>
        </aside>
      </div>
    </div>
  );
}

function FileIcon(props: React.ComponentProps<typeof Clock>) {
  return <Clock {...props} />;
}
