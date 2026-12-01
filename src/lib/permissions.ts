export type AccessControl = {
  roleKey: string;
  permissionKeys: Set<string>;
};

export const PERMISSION_LABELS: Record<string, { es: string; en: string }> = {
  "dashboard.view": { es: "Ver inicio", en: "View dashboard" },
  "orders.view": { es: "Ver pedidos", en: "View orders" },
  "orders.create": { es: "Crear pedidos", en: "Create orders" },
  "orders.edit": { es: "Editar pedidos", en: "Edit orders" },
  "orders.delete": { es: "Borrar pedidos", en: "Delete orders" },
  "orders.export": { es: "Exportar pedidos", en: "Export orders" },
  "orders.approve": { es: "Aprobar pedidos", en: "Approve orders" },
  "deliveries.view": { es: "Ver entregas", en: "View deliveries" },
  "deliveries.edit": { es: "Editar entregas", en: "Edit deliveries" },
  "payments.view": { es: "Ver pagos", en: "View payments" },
  "payments.edit": { es: "Editar pagos", en: "Edit payments" },
  "payments.approve": { es: "Aprobar pagos", en: "Approve payments" },
  "catalog.view": { es: "Ver catálogo", en: "View catalog" },
  "catalog.create": { es: "Crear productos", en: "Create products" },
  "catalog.edit": { es: "Editar productos", en: "Edit products" },
  "catalog.delete": { es: "Borrar productos", en: "Delete products" },
  "combos.view": { es: "Ver combos", en: "View combos" },
  "combos.edit": { es: "Editar combos", en: "Edit combos" },
  "inventory.view": { es: "Ver inventario", en: "View inventory" },
  "inventory.edit": { es: "Editar inventario", en: "Edit inventory" },
  "events.view": { es: "Ver eventos", en: "View events" },
  "events.create": { es: "Crear eventos", en: "Create events" },
  "events.edit": { es: "Editar eventos", en: "Edit events" },
  "events.delete": { es: "Borrar eventos", en: "Delete events" },
  "events.export": { es: "Exportar eventos", en: "Export events" },
  "events.approve": { es: "Aprobar eventos", en: "Approve events" },
  "customers.view": { es: "Ver clientes", en: "View customers" },
  "customers.create": { es: "Crear clientes", en: "Create customers" },
  "customers.edit": { es: "Editar clientes", en: "Edit customers" },
  "customers.export": { es: "Exportar clientes", en: "Export customers" },
  "marketing.view": { es: "Ver marketing", en: "View marketing" },
  "marketing.edit": { es: "Editar marketing", en: "Edit marketing" },
  "content.view": { es: "Ver contenido", en: "View content" },
  "content.edit": { es: "Editar contenido", en: "Edit content" },
  "content.publish": { es: "Publicar contenido", en: "Publish content" },
  "seo.view": { es: "Ver SEO", en: "View SEO" },
  "seo.edit": { es: "Editar SEO", en: "Edit SEO" },
  "reports.view": { es: "Ver reportes", en: "View reports" },
  "reports.export": { es: "Exportar reportes", en: "Export reports" },
  "communications.view": { es: "Ver comunicaciones", en: "View communications" },
  "communications.edit": { es: "Editar comunicaciones", en: "Edit communications" },
  "team.view": { es: "Ver equipo", en: "View team" },
  "team.edit": { es: "Editar equipo", en: "Edit team" },
  "settings.view": { es: "Ver configuración", en: "View settings" },
  "settings.edit": { es: "Editar configuración", en: "Edit settings" },
  "system.view": { es: "Ver sistema", en: "View system" },
  "audit.view": { es: "Ver auditoría", en: "View audit" },
  "costs.view": { es: "Ver costos y márgenes", en: "View costs and margins" },
  "prices.edit": { es: "Cambiar precios", en: "Change prices" },
  "payments.confirm": { es: "Confirmar pagos", en: "Confirm payments" },
  "refunds.issue": { es: "Emitir reembolsos", en: "Issue refunds" },
  "customers.export.sensitive": { es: "Exportar datos de clientes", en: "Export customer data" },
  "exchange.edit": { es: "Cambiar tasa USD/CUP", en: "Change USD/CUP rate" },
  "users.manage": { es: "Gestionar usuarios", en: "Manage users" },
  "audit.export": { es: "Exportar auditoría", en: "Export audit" },
  "backups.restore": { es: "Restaurar copias", en: "Restore backups" }
};

export const permissionLabel = (key: string, locale: "es" | "en") =>
  PERMISSION_LABELS[key]?.[locale] ?? key;

export function hasPermission(access: AccessControl | null | undefined, key: string) {
  if (!access) return false;
  if (access.roleKey === "OWNER") return true;
  return access.permissionKeys.has(key);
}

export function hasAnyPermission(access: AccessControl | null | undefined, keys: string[]) {
  return keys.some((key) => hasPermission(access, key));
}
