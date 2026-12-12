import type { NextRequest } from "next/server";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createTablePdf } from "@/lib/pdf-table";
import { statusLabel } from "@/lib/status-labels";

type Spec = {
  permission: string;
  title: string;
  subtitle: string;
  columns: { label: string; width: number }[];
  rows: () => Promise<string[][]>;
};

const date = (value: Date | null | undefined) => value ? new Intl.DateTimeFormat("es-CU", { dateStyle: "short" }).format(value) : "-";
const dateTime = (value: Date | null | undefined) => value ? new Intl.DateTimeFormat("es-CU", { dateStyle: "short", timeStyle: "short" }).format(value) : "-";
const money = (value: unknown) => `$${Number(value ?? 0).toFixed(2)}`;
const text = (value: unknown) => String(value ?? "").replaceAll("_", " ");

const specs: Record<string, Spec> = {
  orders: {
    permission: "orders.view",
    title: "Pedidos",
    subtitle: "Listado general de pedidos de la tienda",
    columns: [{ label: "Código", width: 1.2 }, { label: "Fecha", width: 1 }, { label: "Cliente", width: 1.6 }, { label: "Teléfono", width: 1.1 }, { label: "Total", width: 0.8 }, { label: "Pago", width: 0.9 }, { label: "Estado", width: 1.1 }],
    rows: async () => (await prisma.order.findMany({ include: { customer: true }, orderBy: { createdAt: "desc" }, take: 500 })).map((order) => [order.code, date(order.createdAt), order.customer?.name ?? order.buyerName, order.buyerPhone, money(order.totalUsd), statusLabel(order.paymentStatus, "es"), statusLabel(order.status, "es")])
  },
  customers: {
    permission: "customers.view",
    title: "Clientes",
    subtitle: "Base de clientes activos",
    columns: [{ label: "Nombre", width: 1.8 }, { label: "Teléfono", width: 1.2 }, { label: "Email", width: 1.8 }, { label: "Tipo", width: 0.9 }, { label: "Pedidos", width: 0.7 }, { label: "Gastado", width: 0.9 }, { label: "Último pedido", width: 1 }],
    rows: async () => (await prisma.customer.findMany({ where: { deletedAt: null }, include: { _count: { select: { orders: true } } }, orderBy: { createdAt: "desc" }, take: 1000 })).map((customer) => [customer.name, customer.phone, customer.email ?? "-", customer.type, String(customer._count.orders), money(customer.totalSpentUsd), date(customer.lastOrderAt)])
  },
  events: {
    permission: "events.view",
    title: "Solicitudes de eventos",
    subtitle: "Eventos y presupuestos",
    columns: [{ label: "Código", width: 1.1 }, { label: "Contacto", width: 1.6 }, { label: "Teléfono", width: 1.1 }, { label: "Tipo", width: 1.1 } as never, { label: "Fecha", width: 0.9 }, { label: "Invitados", width: 0.7 }, { label: "Presupuesto", width: 0.9 }, { label: "Estado", width: 1.1 }],
    rows: async () => (await prisma.eventRequest.findMany({ orderBy: { eventDate: "desc" }, take: 500 })).map((event) => [event.code, event.contactName, event.phone, event.eventType, date(event.eventDate), String(event.guests), event.budgetUsd ? money(event.budgetUsd) : "-", statusLabel(event.status, "es")])
  },
  products: {
    permission: "catalog.view",
    title: "Productos",
    subtitle: "Catálogo y existencias",
    columns: [{ label: "SKU", width: 1.1 }, { label: "Producto", width: 2 }, { label: "Categoría", width: 1.2 }, { label: "Precio", width: 0.9 }, { label: "Stock", width: 0.7 }, { label: "Estado", width: 1 }],
    rows: async () => (await prisma.product.findMany({ where: { deletedAt: null }, include: { category: true }, orderBy: { nameEs: "asc" }, take: 1000 })).map((product) => [product.sku, product.nameEs, product.category.nameEs, money(product.priceUsd), String(product.stock), statusLabel(product.status, "es")])
  },
  combos: {
    permission: "combos.view",
    title: "Combos",
    subtitle: "Combos y packs de la tienda",
    columns: [{ label: "Nombre", width: 2 }, { label: "Nivel", width: 0.9 }, { label: "Precio", width: 0.9 }, { label: "Productos", width: 0.8 }, { label: "Visible", width: 0.7 }],
    rows: async () => (await prisma.combo.findMany({ include: { _count: { select: { items: true } } }, orderBy: { nameEs: "asc" } })).map((combo) => [combo.nameEs, combo.level, combo.priceUsd ? money(combo.priceUsd) : "-", String(combo._count.items), combo.visible ? "Sí" : "No"])
  },
  routes: {
    permission: "deliveries.view",
    title: "Rutas de entrega",
    subtitle: "Rutas, mensajeros y pedidos asignados",
    columns: [{ label: "Fecha", width: 0.9 }, { label: "Mensajero", width: 1.4 }, { label: "Zona", width: 1.6 }, { label: "Pedidos", width: 0.7 }, { label: "Estado", width: 1 }, { label: "Notas", width: 2 }],
    rows: async () => (await prisma.deliveryRoute.findMany({ include: { courier: true, zone: { include: { province: true, municipality: true } }, _count: { select: { orders: true } } }, orderBy: { date: "desc" }, take: 500 })).map((route) => [date(route.date), route.courier.name, `${route.zone.municipality?.name ?? route.zone.province.name} · ${route.zone.name}`, String(route._count.orders), statusLabel(route.status, "es"), route.notes ?? "-"])
  },
  payments: {
    permission: "payments.view",
    title: "Pagos",
    subtitle: "Cobros registrados y conciliación",
    columns: [{ label: "Fecha", width: 0.9 }, { label: "Pedido", width: 1.1 }, { label: "Método", width: 1.2 }, { label: "Monto", width: 0.9 }, { label: "Referencia", width: 1.5 }, { label: "Estado", width: 0.9 }],
    rows: async () => (await prisma.payment.findMany({ include: { order: true, method: true }, orderBy: { createdAt: "desc" }, take: 500 })).map((payment) => [dateTime(payment.createdAt), payment.order?.code ?? "-", payment.method.nameEs, money(payment.amountUsd), payment.reference ?? "-", statusLabel(payment.status, "es")])
  },
  refunds: {
    permission: "payments.view",
    title: "Reembolsos",
    subtitle: "Solicitudes y decisiones de reembolso",
    columns: [{ label: "Fecha", width: 0.9 }, { label: "Pedido", width: 1.1 }, { label: "Monto", width: 0.9 }, { label: "Motivo", width: 2 }, { label: "Estado", width: 1 }],
    rows: async () => (await prisma.refund.findMany({ include: { order: true }, orderBy: { createdAt: "desc" }, take: 500 })).map((refund) => [dateTime(refund.createdAt), refund.order.code, money(refund.amountUsd), refund.reason ?? "-", statusLabel(refund.status, "es")])
  },
  coupons: {
    permission: "marketing.view",
    title: "Cupones",
    subtitle: "Cupones y promociones",
    columns: [{ label: "Código", width: 1.1 }, { label: "Tipo", width: 1 }, { label: "Valor", width: 0.8 }, { label: "Desde", width: 0.9 }, { label: "Hasta", width: 0.9 }, { label: "Usos", width: 0.7 }, { label: "Activo", width: 0.7 }],
    rows: async () => (await prisma.coupon.findMany({ include: { _count: { select: { redemptions: true } } }, orderBy: { validFrom: "desc" } })).map((coupon) => [coupon.code, coupon.type, coupon.type === "percentage" ? `${Number(coupon.value)}%` : money(coupon.value), date(coupon.validFrom), date(coupon.validTo), `${coupon._count.redemptions}/${coupon.maxUses ?? "∞"}`, coupon.active ? "Sí" : "No"])
  },
  campaigns: {
    permission: "marketing.view",
    title: "Campañas",
    subtitle: "Campañas de email y segmentos",
    columns: [{ label: "Nombre", width: 1.5 }, { label: "Asunto", width: 2 }, { label: "Estado", width: 0.9 }, { label: "Programada", width: 1 }],
    rows: async () => (await prisma.campaign.findMany({ orderBy: { createdAt: "desc" } })).map((campaign) => [campaign.name, campaign.subject, statusLabel(campaign.status, "es"), date(campaign.scheduledAt)])
  },
  subscribers: {
    permission: "marketing.view",
    title: "Suscriptores",
    subtitle: "Lista de correo",
    columns: [{ label: "Email", width: 2 }, { label: "Nombre", width: 1.5 }, { label: "Origen", width: 1 }, { label: "Estado", width: 0.9 }, { label: "Alta", width: 0.9 }],
    rows: async () => (await prisma.subscriber.findMany({ orderBy: { createdAt: "desc" }, take: 2000 })).map((subscriber) => [subscriber.email, subscriber.name ?? "-", subscriber.source ?? "-", subscriber.status, date(subscriber.createdAt)])
  },
  pages: {
    permission: "content.view",
    title: "Páginas",
    subtitle: "Contenido editable del sitio",
    columns: [{ label: "Título", width: 2 }, { label: "Slug", width: 1.4 }, { label: "Idioma", width: 0.7 }, { label: "Versión", width: 0.7 }, { label: "Publicada", width: 0.9 }],
    rows: async () => (await prisma.page.findMany({ orderBy: { updatedAt: "desc" } })).map((page) => [page.title, `/${page.slug}`, page.locale, String(page.version), date(page.publishedAt)])
  },
  posts: {
    permission: "content.view",
    title: "Blog",
    subtitle: "Artículos publicados y borradores",
    columns: [{ label: "Título", width: 2 }, { label: "Slug", width: 1.5 }, { label: "Categoría", width: 1 }, { label: "Estado", width: 0.9 }, { label: "Fecha", width: 0.9 }],
    rows: async () => (await prisma.post.findMany({ orderBy: { updatedAt: "desc" } })).map((post) => [post.title, `/${post.slug}`, post.category ?? "-", post.status, date(post.publishedAt)])
  },
  portfolio: {
    permission: "content.view",
    title: "Portafolio",
    subtitle: "Trabajos y eventos realizados",
    columns: [{ label: "Título ES", width: 2 }, { label: "Título EN", width: 2 }, { label: "Tipo", width: 1 }, { label: "Fecha", width: 0.9 }, { label: "Destacado", width: 0.7 }],
    rows: async () => (await prisma.portfolioItem.findMany({ orderBy: { eventDate: "desc" } })).map((item) => [item.titleEs, item.titleEn, item.eventType, date(item.eventDate), item.featured ? "Sí" : "No"])
  },
  stock: {
    permission: "inventory.view",
    title: "Inventario",
    subtitle: "Existencias y umbrales",
    columns: [{ label: "SKU", width: 1.1 }, { label: "Producto", width: 2.2 }, { label: "Stock", width: 0.7 }, { label: "Mínimo", width: 0.7 }, { label: "Categoría", width: 1.2 }, { label: "Estado", width: 1 }],
    rows: async () => (await prisma.product.findMany({ where: { deletedAt: null }, include: { category: true }, orderBy: { stock: "asc" } })).map((product) => [product.sku, product.nameEs, String(product.stock), String(product.lowStockThreshold), product.category.nameEs, statusLabel(product.status, "es")])
  },
  redirects: {
    permission: "seo.view",
    title: "Redirecciones",
    subtitle: "Enlaces SEO",
    columns: [{ label: "Desde", width: 2 }, { label: "Hacia", width: 2 }, { label: "Código", width: 0.7 }, { label: "Visitas", width: 0.7 }, { label: "Creada", width: 0.9 }],
    rows: async () => (await prisma.redirect.findMany({ orderBy: { createdAt: "desc" } })).map((redirect) => [redirect.fromPath, redirect.toPath, String(redirect.statusCode), String(redirect.hits), date(redirect.createdAt)])
  },
  templates: {
    permission: "communications.view",
    title: "Plantillas",
    subtitle: "Plantillas de WhatsApp y email",
    columns: [{ label: "Canal", width: 0.8 }, { label: "Nombre", width: 1.7 }, { label: "Clave", width: 1.3 }, { label: "Asunto / estado", width: 2 }],
    rows: async () => {
      const [whatsapp, email] = await Promise.all([prisma.whatsAppTemplate.findMany({ orderBy: { name: "asc" } }), prisma.emailTemplate.findMany({ orderBy: { name: "asc" } })]);
      return [...whatsapp.map((template) => ["WhatsApp", template.name, template.key, template.status]), ...email.map((template) => ["Email", template.name, template.key, template.subject])];
    }
  },
  team: {
    permission: "team.view",
    title: "Equipo",
    subtitle: "Usuarios y roles",
    columns: [{ label: "Nombre", width: 1.7 }, { label: "Email", width: 2 }, { label: "Rol", width: 1 }, { label: "Estado", width: 0.8 }, { label: "Último acceso", width: 1 }],
    rows: async () => (await prisma.user.findMany({ include: { role: true }, orderBy: { createdAt: "asc" } })).map((user) => [user.name, user.email, user.role.nameEs, user.status, dateTime(user.lastLoginAt)])
  },
  audit: {
    permission: "audit.view",
    title: "Auditoría",
    subtitle: "Actividad reciente del panel",
    columns: [{ label: "Fecha", width: 1 }, { label: "Actor", width: 1.7 }, { label: "Módulo", width: 0.8 }, { label: "Acción", width: 1.3 }, { label: "Entidad", width: 1.5 }],
    rows: async () => (await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 1000 })).map((log) => [dateTime(log.createdAt), log.actorEmail, log.module, log.action, `${log.entity ?? "-"}${log.entityId ? ` · ${log.entityId.slice(0, 8)}` : ""}`])
  },
  geography: {
    permission: "settings.view",
    title: "Geografía",
    subtitle: "Provincias y municipios de Cuba",
    columns: [{ label: "Código", width: 0.7 }, { label: "Provincia", width: 1.8 }, { label: "Municipios", width: 0.8 }, { label: "Zonas", width: 0.7 }],
    rows: async () => (await prisma.province.findMany({ include: { _count: { select: { municipalities: true, zones: true } } }, orderBy: { code: "asc" } })).map((province) => [province.code, province.name, String(province._count.municipalities), String(province._count.zones)])
  },
  backups: {
    permission: "system.view",
    title: "Copias de seguridad",
    subtitle: "Respaldos del sistema",
    columns: [{ label: "Archivo", width: 2.2 }, { label: "Estado", width: 0.9 }, { label: "Tamaño", width: 0.8 }, { label: "Creado", width: 1 }],
    rows: async () => (await prisma.backup.findMany({ orderBy: { createdAt: "desc" } })).map((backup) => [backup.filename, backup.status, backup.size ? `${(backup.size / 1024).toFixed(1)} KB` : "-", dateTime(backup.createdAt)])
  },
  reports: {
    permission: "reports.view",
    title: "Resumen del negocio",
    subtitle: "Indicadores del período actual",
    columns: [{ label: "Indicador", width: 2 }, { label: "Valor", width: 1 }],
    rows: async () => {
      const [orders, customers, products, events, revenue] = await Promise.all([
        prisma.order.count(),
        prisma.customer.count({ where: { deletedAt: null } }),
        prisma.product.count({ where: { deletedAt: null } }),
        prisma.eventRequest.count(),
        prisma.order.aggregate({ _sum: { totalUsd: true }, where: { paymentStatus: "PAID" } })
      ]);
      return [["Pedidos totales", String(orders)], ["Clientes activos", String(customers)], ["Productos", String(products)], ["Solicitudes de eventos", String(events)], ["Ingresos cobrados", money(revenue._sum.totalUsd)], ["Generado", dateTime(new Date())]];
    }
  }
};

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type") ?? "orders";
  if (type === "reports") {
    await requirePermission("reports.view");
    const { createSalesReportPdf } = await import("@/lib/admin/informe-ventas");
    const params = request.nextUrl.searchParams;
    const { bytes, filename } = await createSalesReportPdf(params.get("from"), params.get("to"));
    return new Response(bytes, { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${filename}"`, "cache-control": "no-store" } });
  }
  const spec = specs[type];
  if (!spec) return new Response("Tipo de exportación no válido", { status: 400 });
  await requirePermission(spec.permission);
  const { permission: _permission, rows: loadRows, ...table } = spec;
  const { bytes, filename } = await createTablePdf({ ...table, rows: await loadRows(), filename: `${type}.pdf` });
  return new Response(bytes, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store"
    }
  });
}
