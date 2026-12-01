"use client";

import { BarChart3, Calendar, Package, ShoppingBag, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn, formatPrice } from "@/lib/utils";

type ProductRow = { id: string; code: string; name: string; stock: number; price: number; category: string };
type Order = { id: string; customer: string; total: number; status: string; orderType: string; date: string };
type EventRequest = { name: string; eventType: string; date: string; place: string; guests: string; budget: string };

export function AdminDashboard({ products, locale }: { products: ProductRow[]; locale: Locale }) {
  const [tab, setTab] = useState<"overview" | "products" | "orders" | "events">("overview");
  const [orders, setOrders] = useState<Order[]>([]);
  const [events, setEvents] = useState<EventRequest[]>([]);

  useEffect(() => {
    fetch("/api/orders").then((r) => r.json()).then((d) => setOrders(d.orders ?? [])).catch(() => {});
    fetch("/api/event-requests").then((r) => r.json()).then((d) => setEvents(d.requests ?? [])).catch(() => {});
  }, []);

  const revenue = orders.reduce((n, o) => n + o.total, 0);
  const lowStock = products.filter((p) => p.stock <= 8);
  const tabs = [
    { key: "overview" as const, label: tr(ui.admin.overview, locale), icon: BarChart3 },
    { key: "products" as const, label: tr(ui.admin.products, locale), icon: Package },
    { key: "orders" as const, label: tr(ui.admin.orders, locale), icon: ShoppingBag },
    { key: "events" as const, label: tr(ui.admin.events, locale), icon: Calendar }
  ];

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button key={t.key} type="button" onClick={() => setTab(t.key)} className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm", tab === t.key ? "bg-ink text-white dark:bg-champagne dark:text-ink" : "border border-ink/15 text-ink/70 dark:border-white/15 dark:text-white/60")}>
            <t.icon className="h-4 w-4" />{t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: tr(ui.admin.sales, locale), value: formatPrice(revenue), icon: BarChart3 },
            { label: tr(ui.admin.orders, locale), value: String(orders.length), icon: ShoppingBag },
            { label: tr(ui.admin.events, locale), value: String(events.length), icon: Calendar },
            { label: tr(ui.admin.lowStock, locale), value: String(lowStock.length), icon: Package }
          ].map((card) => (
            <div key={card.label} className="rounded-2xl border border-ink/8 bg-white p-5 dark:border-white/10 dark:bg-[#171717]">
              <card.icon className="h-5 w-5 text-champagne" />
              <p className="mt-3 font-serif text-2xl text-ink dark:text-white">{card.value}</p>
              <p className="text-[11px] uppercase tracking-wide text-muted dark:text-white/40">{card.label}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "products" && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/8 dark:border-white/10">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory text-[11px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/40">
              <tr><th className="px-4 py-3">{tr(ui.admin.products, locale)}</th><th className="px-4 py-3">{tr(ui.common.category, locale)}</th><th className="px-4 py-3">{tr(ui.common.price, locale)}</th><th className="px-4 py-3">{tr(ui.common.units, locale)}</th></tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {products.map((p) => (
                <tr key={p.id} className="text-ink/80 dark:text-white/70">
                  <td className="px-4 py-3"><span className="text-[10px] text-muted dark:text-white/40">{p.code}</span><br />{p.name}</td>
                  <td className="px-4 py-3 capitalize">{p.category}</td>
                  <td className="px-4 py-3">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3"><span className={cn("rounded-full px-2 py-0.5 text-xs", p.stock <= 8 ? "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300" : "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-300")}>{p.stock}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "orders" && (
        <div className="mt-6 space-y-2">
          {orders.length === 0 ? <p className="rounded-2xl border border-dashed border-ink/15 p-8 text-center text-sm text-muted dark:border-white/15 dark:text-white/50">{tr(ui.admin.demoNote, locale)}</p> : orders.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink/8 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-[#171717]">
              <span className="font-medium text-ink dark:text-white">{o.id} · {o.customer}</span>
              <span className="text-xs text-muted dark:text-white/50">{o.orderType}</span>
              <span className="text-champagne">{formatPrice(o.total)}</span>
              <span className="rounded-full bg-champagne/10 px-2 py-0.5 text-[11px] text-champagne">{o.status}</span>
            </div>
          ))}
        </div>
      )}

      {tab === "events" && (
        <div className="mt-6 space-y-2">
          {events.length === 0 ? <p className="rounded-2xl border border-dashed border-ink/15 p-8 text-center text-sm text-muted dark:border-white/15 dark:text-white/50">{tr(ui.admin.demoNote, locale)}</p> : events.map((e, i) => (
            <div key={`${e.name}-${i}`} className="rounded-xl border border-ink/8 bg-white px-4 py-3 text-sm dark:border-white/10 dark:bg-[#171717]">
              <p className="font-medium text-ink dark:text-white">{e.name} · <span className="capitalize text-champagne">{e.eventType}</span></p>
              <p className="text-xs text-muted dark:text-white/50">{e.date} · {e.place} · {e.guests} {locale === "es" ? "invitados" : "guests"} · ${e.budget}</p>
            </div>
          ))}
        </div>
      )}
      <p className="mt-6 text-[11px] text-muted dark:text-white/40">{tr(ui.admin.demoNote, locale)}</p>
    </div>
  );
}
