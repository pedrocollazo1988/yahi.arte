"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  Bell,
  Boxes,
  CalendarClock,
  CalendarDays,
  ChevronLeft,
  CircleHelp,
  CreditCard,
  FileDown,
  FileText,
  FolderTree,
  Gift,
  Globe2,
  LayoutDashboard,
  ListTodo,
  LogOut,
  MapPinned,
  Megaphone,
  Menu,
  MessageCircle,
  Package,
  Plus,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Truck,
  User,
  Users,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";
import { Logo } from "@/components/logo";
import { AdminThemeToggle } from "@/components/admin/admin-theme-toggle";
import { AdminLocaleToggle } from "@/components/admin/admin-locale-toggle";
import { SessionGuard } from "@/components/admin/session-guard";
import { logoutAction } from "@/app/admin/actions";

type ShellUser = {
  name: string;
  email: string;
  role: string;
  roleKey: string;
};

type NavItem = {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  permission?: string;
};

type NavGroup = { label: string; items: NavItem[] };

export function AdminShell({
  user,
  permissions,
  locale,
  notificationCount,
  taskCount,
  children
}: {
  user: ShellUser;
  permissions: string[];
  locale: Locale;
  notificationCount: number;
  taskCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const can = (permission?: string) => !permission || user.roleKey === "OWNER" || permissions.includes(permission);

  const groups: NavGroup[] = [
    {
      label: adminT(locale, "nav.dashboard"),
      items: [{ href: "/admin", label: adminT(locale, "nav.dashboard"), icon: LayoutDashboard }]
    },
    {
      label: adminT(locale, "group.sales"),
      items: [
        { href: "/admin/pedidos", label: adminT(locale, "nav.orders"), icon: ShoppingBag, permission: "orders.view" },
        { href: "/admin/entregas", label: adminT(locale, "nav.deliveries"), icon: Truck, permission: "deliveries.view" },
        { href: "/admin/pagos", label: adminT(locale, "nav.payments"), icon: CreditCard, permission: "payments.view" }
      ]
    },
    {
      label: adminT(locale, "group.catalog"),
      items: [
        { href: "/admin/productos", label: adminT(locale, "nav.products"), icon: Package, permission: "catalog.view" },
        { href: "/admin/categorias", label: adminT(locale, "nav.categories"), icon: FolderTree, permission: "catalog.view" },
        { href: "/admin/combos", label: adminT(locale, "nav.combos"), icon: Gift, permission: "combos.view" },
        { href: "/admin/inventario", label: adminT(locale, "nav.inventory"), icon: Boxes, permission: "inventory.view" }
      ]
    },
    {
      label: adminT(locale, "group.events"),
      items: [
        { href: "/admin/eventos", label: adminT(locale, "nav.events"), icon: CalendarDays, permission: "events.view" },
        { href: "/admin/citas", label: locale === "es" ? "Citas y alquiler" : "Bookings & rental", icon: CalendarClock, permission: "events.view" }
      ]
    },
    {
      label: adminT(locale, "group.customers"),
      items: [{ href: "/admin/clientes", label: adminT(locale, "nav.customers"), icon: Users, permission: "customers.view" }]
    },
    {
      label: adminT(locale, "group.marketing"),
      items: [{ href: "/admin/marketing", label: adminT(locale, "nav.marketing"), icon: Megaphone, permission: "marketing.view" }]
    },
    {
      label: adminT(locale, "group.content"),
      items: [
        { href: "/admin/contenido", label: adminT(locale, "nav.content"), icon: FileText, permission: "content.view" },
        { href: "/admin/agenda", label: adminT(locale, "nav.agenda"), icon: CalendarClock, permission: "content.view" },
        { href: "/admin/seo", label: adminT(locale, "nav.seo"), icon: Globe2, permission: "seo.view" }
      ]
    },
    {
      label: adminT(locale, "group.reports"),
      items: [{ href: "/admin/reportes", label: adminT(locale, "nav.reports"), icon: BarChart3, permission: "reports.view" }]
    },
    {
      label: adminT(locale, "group.communications"),
      items: [{ href: "/admin/comunicaciones", label: adminT(locale, "nav.communications"), icon: MessageCircle, permission: "communications.view" }]
    },
    {
      label: adminT(locale, "group.settings"),
      items: [
        { href: "/admin/configuracion", label: adminT(locale, "nav.settings"), icon: Settings, permission: "settings.view" },
        { href: "/admin/configuracion/geografia", label: adminT(locale, "nav.geography"), icon: MapPinned, permission: "settings.view" },
        { href: "/admin/equipo", label: adminT(locale, "nav.team"), icon: ShieldCheck, permission: "team.view" },
        { href: "/admin/auditoria", label: adminT(locale, "nav.audit"), icon: ScrollText, permission: "audit.view" }
      ]
    }
  ];

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing = target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (!typing && !event.metaKey && !event.ctrlKey && event.key.toLowerCase() === "n") {
        window.location.assign("/admin/pedidos/nuevo");
      }
      if (event.key === "Escape") setUserMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);
  useEffect(() => setUserMenuOpen(false), [pathname]);
  useEffect(() => { document.documentElement.lang = locale === "es" ? "es-CU" : "en"; }, [locale]);

  const active = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const exportType = (() => {
    if (pathname === "/admin") return "reports";
    const routes: [string, string][] = [
      ["/admin/pedidos", "orders"],
      ["/admin/clientes", "customers"],
      ["/admin/eventos", "events"],
      ["/admin/productos", "products"],
      ["/admin/combos", "combos"],
      ["/admin/entregas", "routes"],
      ["/admin/pagos", "payments"],
      ["/admin/marketing", "coupons"],
      ["/admin/contenido", "pages"],
      ["/admin/inventario", "stock"],
      ["/admin/seo", "redirects"],
      ["/admin/reportes", "reports"],
      ["/admin/comunicaciones", "templates"],
      ["/admin/sistema", "backups"],
      ["/admin/equipo", "team"],
      ["/admin/auditoria", "audit"],
      ["/admin/configuracion/geografia", "geography"]
    ];
    return routes.find(([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`))?.[1];
  })();

  return (
    <div className="min-h-screen bg-ivory text-ink dark:bg-night dark:text-white">
      <SessionGuard locale={locale} />
      {mobileOpen && <button type="button" aria-label="Cerrar menú" className="fixed inset-0 z-40 bg-ink/50 lg:hidden" onClick={() => setMobileOpen(false)} />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col border-r border-ink/8 bg-white transition-transform duration-200 dark:border-white/10 dark:bg-night-raised",
          collapsed ? "lg:w-20" : "lg:w-72",
          "w-72",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className={cn("flex h-16 items-center border-b border-ink/8 px-4 dark:border-white/10", collapsed ? "lg:justify-center" : "justify-between")}>
          <Link href="/admin" className="flex items-center" aria-label="Yahi@rte panel">
            <Logo size={collapsed ? "sm" : "md"} />
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Cerrar menú">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Menú del panel">
          {groups.map((group) => {
            const items = group.items.filter((item) => can(item.permission));
            if (items.length === 0) return null;
            return (
              <div key={group.label}>
                {!collapsed && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted dark:text-white/50">{group.label}</p>}
                <div className="space-y-1">
                  {items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active(item.href) ? "page" : undefined}
                        title={collapsed ? item.label : undefined}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                          active(item.href)
                            ? "bg-copper/10 font-semibold text-copper dark:bg-copper/15 dark:text-white"
                            : "text-ink/65 hover:bg-ink/5 hover:text-ink dark:text-white/60 dark:hover:bg-white/5 dark:hover:text-white",
                          collapsed && "lg:justify-center lg:px-2"
                        )}
                      >
                        <Icon className="h-4.5 w-4.5 shrink-0" strokeWidth={1.7} aria-hidden />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-ink/8 p-3 dark:border-white/10">
          <Link href="/admin/ayuda" className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink/60 hover:bg-ink/5 dark:text-white/55 dark:hover:bg-white/5", collapsed && "lg:justify-center")}>
            <CircleHelp className="h-4.5 w-4.5" strokeWidth={1.7} />
            {!collapsed && adminT(locale, "common.help")}
          </Link>
          <button type="button" onClick={() => setCollapsed((value) => !value)} className={cn("mt-1 hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-ink/60 hover:bg-ink/5 dark:text-white/55 dark:hover:bg-white/5 lg:flex", collapsed && "justify-center")}>
            <ChevronLeft className={cn("h-4.5 w-4.5 transition", collapsed && "rotate-180")} strokeWidth={1.7} />
            {!collapsed && (locale === "es" ? "Plegar menú" : "Collapse menu")}
          </button>
        </div>
      </aside>

      <div className={cn("transition-[padding] duration-200", collapsed ? "lg:pl-20" : "lg:pl-72")}>
        <header className="sticky top-0 z-30 border-b border-ink/8 bg-ivory/85 dark:border-white/10 dark:bg-night/85">
          <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-5">
            <button type="button" className="grid h-9 w-9 place-items-center rounded-full border border-ink/10 lg:hidden dark:border-white/10" onClick={() => setMobileOpen(true)} aria-label="Abrir menú">
              <Menu className="h-5 w-5" />
            </button>

            <form action="/admin/pedidos" method="get" className="relative hidden min-w-0 flex-1 sm:block sm:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted dark:text-white/55" />
              <input
                ref={searchRef}
                name="q"
                type="search"
                placeholder={adminT(locale, "common.searchGlobal")}
                aria-label={adminT(locale, "common.searchGlobal")}
                className="h-10 w-full rounded-full border border-ink/10 bg-white/80 pl-9 pr-14 text-sm outline-none ring-copper/30 placeholder:text-muted focus:ring-4 dark:border-white/10 dark:bg-white/5 dark:placeholder:text-white/35"
              />
              <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-ink/10 px-1.5 py-0.5 text-[10px] text-muted dark:border-white/15 dark:text-white/55 md:block">⌘K</kbd>
            </form>

            <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
              <details className="relative">
                <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-full bg-copper-solid px-3 text-xs font-semibold text-white [&::-webkit-details-marker]:hidden">
                  <Plus className="h-4 w-4" /> <span className="hidden sm:inline">{adminT(locale, "common.create")}</span>
                </summary>
                <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-night-raised">
                  {[
                    ["/admin/pedidos/nuevo", adminT(locale, "orders.new")],
                    ["/admin/eventos", adminT(locale, "events.new")],
                    ["/admin/productos/nuevo", adminT(locale, "nav.products")],
                    ["/admin/clientes", adminT(locale, "nav.customers")]
                  ].map(([href, label]) => (
                    <Link key={href} href={href} className="block rounded-xl px-3 py-2 text-sm text-ink/75 hover:bg-ink/5 dark:text-white/70 dark:hover:bg-white/5">{label}</Link>
                  ))}
                </div>
              </details>

              <Link href="/admin/notificaciones" className="relative grid h-9 w-9 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink/65 hover:text-ink dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:text-white" aria-label={adminT(locale, "common.notifications")}>
                <Bell className="h-4 w-4" />
                {notificationCount > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-copper-solid px-1 text-[9px] font-bold text-white">{notificationCount}</span>}
              </Link>
              <Link href="/admin/tareas" className="relative hidden h-9 w-9 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink/65 hover:text-ink sm:grid dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:text-white" aria-label={adminT(locale, "common.tasks")}>
                <ListTodo className="h-4 w-4" />
                {taskCount > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-copper-deep px-1 text-[9px] font-bold text-white">{taskCount}</span>}
              </Link>
              {exportType && (
                <a
                  href={`/admin/export/pdf?type=${exportType}`}
                  className="grid h-9 w-9 place-items-center rounded-full border border-ink/10 bg-white/70 text-ink/65 hover:text-copper dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:text-copper"
                  title={locale === "es" ? "Exportar esta página a PDF" : "Export this page to PDF"}
                  aria-label={locale === "es" ? "Exportar a PDF" : "Export to PDF"}
                >
                  <FileDown className="h-4 w-4" />
                </a>
              )}
              <a
                href={`/${locale}`}
                className="flex h-9 items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-2 text-xs font-semibold text-ink/65 transition hover:border-copper/40 hover:text-copper sm:px-3 dark:border-white/10 dark:bg-white/5 dark:text-white/60 dark:hover:text-copper"
                title={adminT(locale, "common.backToStore")}
                aria-label={adminT(locale, "common.backToStore")}
              >
                <Store className="h-4 w-4" />
                <span className="hidden md:inline">{adminT(locale, "common.backToStore")}</span>
              </a>
              <AdminLocaleToggle locale={locale} />
              <AdminThemeToggle locale={locale} />

              <div className="relative" onMouseLeave={() => setUserMenuOpen(false)}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((value) => !value)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="menu"
                  className="flex h-9 items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-1.5 pr-2.5 dark:border-white/10 dark:bg-white/5"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-copper-solid text-xs font-bold text-white">{user.name.slice(0, 1).toUpperCase()}</span>
                  <span className="hidden max-w-28 truncate text-xs font-medium md:block">{user.name}</span>
                </button>
                {userMenuOpen && (
                <div role="menu" className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-night-raised">
                  <div className="border-b border-ink/8 px-3 py-2 dark:border-white/10">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted dark:text-white/55">{user.email}</p>
                    <p className="mt-1 text-[10px] uppercase tracking-wide text-copper">{user.role}</p>
                  </div>
                  <Link href="/admin/perfil" className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/5"><User className="h-4 w-4" /> {adminT(locale, "common.profile")}</Link>
                  <Link href="/admin/perfil#sesiones" className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm hover:bg-ink/5 dark:hover:bg-white/5"><ShieldCheck className="h-4 w-4" /> {adminT(locale, "common.sessions")}</Link>
                  <form action={logoutAction}>
                    <button type="submit" className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50 dark:text-red-300 dark:hover:bg-red-900/20"><LogOut className="h-4 w-4" /> {adminT(locale, "common.logout")}</button>
                  </form>
                </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-3 py-5 pb-24 sm:px-5 lg:px-8 lg:pb-10">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1 dark:border-white/10 dark:bg-night-raised/95 lg:hidden" aria-label="Acciones principales">
        <div className="mx-auto grid max-w-md grid-cols-4">
          {[
            ["/admin", adminT(locale, "nav.dashboard"), LayoutDashboard],
            ["/admin/pedidos", adminT(locale, "nav.orders"), ShoppingBag],
            ["/admin/eventos", adminT(locale, "nav.events"), CalendarDays],
            ["/admin/pedidos/nuevo", adminT(locale, "common.create"), Plus]
          ].map(([href, label, Icon]) => {
            const IconComponent = Icon as typeof LayoutDashboard;
            return (
              <Link key={String(href)} href={String(href)} className={cn("flex flex-col items-center gap-1 rounded-xl py-2 text-[10px]", active(String(href)) ? "text-copper" : "text-ink/55 dark:text-white/50")}>
                <IconComponent className="h-5 w-5" strokeWidth={1.8} />
                <span className="truncate">{String(label)}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
