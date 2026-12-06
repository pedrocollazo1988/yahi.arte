import Link from "next/link";
import { ArrowLeft, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/logo";
import { AdminThemeToggle } from "@/components/admin/admin-theme-toggle";
import { adminT } from "@/lib/admin-i18n";
import type { Locale } from "@/lib/i18n";

export function AuthShell({
  locale,
  title,
  text,
  children,
  back = true
}: {
  locale: Locale;
  title: string;
  text?: string;
  children: React.ReactNode;
  back?: boolean;
}) {
  return (
    <div className="grid min-h-screen bg-ivory dark:bg-[#121A16] lg:grid-cols-[1.05fr_0.95fr]">
      <div className="relative hidden overflow-hidden bg-gradient-to-br from-ink via-[#171310] to-[#2a1a13] p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -left-24 top-20 h-72 w-72 rounded-full border border-champagne/20" />
        <div className="absolute -right-20 bottom-10 h-80 w-80 rounded-full border border-champagne/15" />
        <div className="relative">
          <Logo size="lg" onDark />
          <p className="mt-10 max-w-md font-serif text-4xl leading-tight">
            {locale === "es" ? "Todo tu negocio, en un solo lugar." : "Your whole business, in one place."}
          </p>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/65">
            {locale === "es"
              ? "Pedidos, eventos, clientes, contenido y pagos. El panel interno de Yahi@rte, pensado para un equipo pequeño y para el móvil."
              : "Orders, events, customers, content and payments. Yahi@rte's internal panel, built for a small team and for mobile."}
          </p>
        </div>
        <div className="relative grid gap-3 text-sm text-white/70">
          <p className="flex items-center gap-3"><ShieldCheck className="h-4 w-4 text-copper" /> {locale === "es" ? "Roles, 2FA y registro de actividad." : "Roles, 2FA and audit log."}</p>
          <p className="flex items-center gap-3"><LockKeyhole className="h-4 w-4 text-copper" /> {locale === "es" ? "Sesiones con cierre por inactividad." : "Sessions that close on inactivity."}</p>
          <p className="flex items-center gap-3"><Sparkles className="h-4 w-4 text-copper" /> {locale === "es" ? "La misma identidad de la tienda." : "The same identity as the shop."}</p>
        </div>
      </div>

      <div className="flex min-h-screen flex-col p-5 sm:p-10">
        <div className="flex items-center justify-between">
          <div className="lg:hidden"><Logo /></div>
          <div className="ml-auto flex items-center gap-2">
            <AdminThemeToggle locale={locale} />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            {back && (
              <Link href="/admin/login" className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-muted hover:text-copper dark:text-white/55">
                <ArrowLeft className="h-3.5 w-3.5" /> {adminT(locale, "auth.backToLogin")}
              </Link>
            )}
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-copper">Yahi@rte · {locale === "es" ? "Panel interno" : "Admin panel"}</p>
            <h1 className="mt-2 font-serif text-3xl text-ink dark:text-white sm:text-4xl">{title}</h1>
            {text && <p className="mt-2 text-sm text-muted dark:text-white/50">{text}</p>}
            <div className="mt-7">{children}</div>
          </div>
        </div>
        <p className="text-center text-[10px] text-muted dark:text-white/50">© {new Date().getFullYear()} Yahi@rte Decoración & Eventos · Cuba</p>
      </div>
    </div>
  );
}
