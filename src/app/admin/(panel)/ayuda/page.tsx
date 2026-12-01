import Link from "next/link";
import { BookOpen, CircleHelp, CreditCard, MessageCircle, Package, ShoppingBag, Truck, Users } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";

const guides = [
  { href: "/admin/pedidos", icon: ShoppingBag, es: { title: "Pedidos", text: "Revisa pedidos web, cambia estados, confirma pagos y exporta el listado." }, en: { title: "Orders", text: "Review web orders, change statuses, confirm payments and export the list." } },
  { href: "/admin/entregas", icon: Truck, es: { title: "Entregas", text: "Planifica rutas por fecha y zona, asigna pedidos y registra comprobantes." }, en: { title: "Deliveries", text: "Plan routes by date and zone, assign orders and log proofs." } },
  { href: "/admin/pagos", icon: CreditCard, es: { title: "Pagos", text: "Aprueba comprobantes, registra cobros, emite reembolsos y cierra la caja." }, en: { title: "Payments", text: "Approve proofs, record payments, issue refunds and close the cash drawer." } },
  { href: "/admin/productos", icon: Package, es: { title: "Catálogo", text: "Edita precios y stock; usa Inventario para ajustes y conteos." }, en: { title: "Catalog", text: "Edit prices and stock; use Inventory for adjustments and counts." } },
  { href: "/admin/marketing", icon: MessageCircle, es: { title: "Marketing", text: "Cupones, campañas, segmentos, reseñas y suscriptores." }, en: { title: "Marketing", text: "Coupons, campaigns, segments, reviews and subscribers." } },
  { href: "/admin/comunicaciones", icon: Users, es: { title: "Comunicaciones", text: "Bandeja de WhatsApp/email y plantillas reutilizables." }, en: { title: "Communications", text: "WhatsApp/email inbox and reusable templates." } }
];

export default async function HelpPage() {
  await requireAuth();
  const locale = await getAdminLocale();
  const es = locale === "es";

  return (
    <div>
      <AdminPageHeader
        eyebrow="Yahi@rte"
        title={es ? "Ayuda del panel" : "Panel help"}
        text={es ? "Guías cortas para trabajar con pedidos, entregas, pagos y contenido." : "Short guides for working with orders, deliveries, payments and content."}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {guides.map((guide) => {
          const Icon = guide.icon;
          const copy = es ? guide.es : guide.en;
          return (
            <Link key={guide.href} href={guide.href}>
              <AdminCard className="h-full transition hover:border-copper/40">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-copper/10 text-copper"><Icon className="h-5 w-5" /></span>
                <h2 className="mt-3 font-serif text-xl">{copy.title}</h2>
                <p className="mt-2 text-sm leading-6 text-muted dark:text-white/55">{copy.text}</p>
              </AdminCard>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <AdminCard>
          <h2 className="flex items-center gap-2 font-serif text-xl"><BookOpen className="h-4 w-4 text-copper" /> {es ? "Flujo diario recomendado" : "Recommended daily flow"}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-6 text-ink/70 dark:text-white/60">
            <li>{es ? "Revisa Inicio: pedidos nuevos, pagos por confirmar y entregas del día." : "Check Dashboard: new orders, payments to review and deliveries today."}</li>
            <li>{es ? "Confirma comprobantes en Pagos antes de preparar el pedido." : "Confirm proofs in Payments before preparing the order."}</li>
            <li>{es ? "Agrupa entregas por zona y fecha; actualiza el resultado de cada pedido." : "Group deliveries by zone and date; update each order result."}</li>
            <li>{es ? "Registra incidencias y reprograma desde la ruta, no desde el pedido." : "Log incidents and reschedule from the route, not the order."}</li>
            <li>{es ? "Cierra la caja al final del día y descarga el respaldo si hace falta." : "Close the cash drawer at the end of the day and download a backup if needed."}</li>
          </ol>
        </AdminCard>

        <AdminCard>
          <h2 className="flex items-center gap-2 font-serif text-xl"><CircleHelp className="h-4 w-4 text-copper" /> {es ? "Preguntas frecuentes" : "Frequently asked questions"}</h2>
          <div className="mt-3 space-y-3 text-sm text-ink/70 dark:text-white/60">
            <p><strong>{es ? "¿Dónde cambio el stock?" : "Where do I change stock?"}</strong><br />{es ? "En Inventario, con entrada/salida o conteo físico. Cada cambio queda en el historial." : "In Inventory, with a stock movement or physical count. Every change is logged."}</p>
            <p><strong>{es ? "¿Cómo confirmo un pago?" : "How do I confirm a payment?"}</strong><br />{es ? "En Pagos, revisa el comprobante y pulsa Aprobar. El pedido pasa a pagado automáticamente." : "In Payments, review the proof and click Approve. The order becomes paid automatically."}</p>
            <p><strong>{es ? "¿Puedo crear un pedido manual?" : "Can I create a manual order?"}</strong><br />{es ? "Sí: Pedidos → Nuevo pedido. Puedes elegir cliente, productos, zona, fecha y método de pago." : "Yes: Orders → New order. Choose customer, products, zone, date and payment method."}</p>
            <p><strong>{es ? "¿Los cambios de contenido salen en la web?" : "Do content changes appear on the site?"}</strong><br />{es ? "Las páginas y artículos se publican desde Contenido. El catálogo y los precios se editan en Productos." : "Pages and posts are published from Content. Catalog and prices are edited in Products."}</p>
          </div>
        </AdminCard>
      </div>
    </div>
  );
}
