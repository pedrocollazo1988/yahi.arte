"use client";
import { useCallback } from "react";
import type { ChartConfiguration } from "chart.js";
import ChartCard from "./chart-card";
import type { Tema } from "./charts";
import type { Locale } from "@/lib/i18n";

const usd = (n: number) => `$${n.toLocaleString("es-ES", { maximumFractionDigits: 0 })}`;

export function SalesByDayChart({ title, days, locale }: { title: string; days: { label: string; total: number; orders: number }[]; locale: Locale }) {
  const es = locale === "es";
  const total = days.reduce((s, d) => s + d.total, 0);
  const pedidos = days.reduce((s, d) => s + d.orders, 0);
  const build = useCallback((t: Tema): ChartConfiguration => ({
    type: "bar",
    data: {
      labels: days.map((d) => d.label),
      datasets: [{ label: es ? "Ventas cobradas" : "Paid sales", data: days.map((d) => d.total), backgroundColor: t.series[1], borderRadius: 6, maxBarThickness: 38 }]
    },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => ` ${usd(Number(ctx.parsed.y))} · ${days[ctx.dataIndex]?.orders ?? 0} ${es ? "pedidos" : "orders"}` } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: t.suave } },
        y: { beginAtZero: true, grid: { color: t.rejilla }, border: { display: false }, ticks: { color: t.suave, callback: (v) => usd(Number(v)), maxTicksLimit: 5 } }
      }
    }
  }), [days, es]);
  return (
    <ChartCard
      title={title}
      hint={es ? `${usd(total)} en ${pedidos} pedidos cobrados` : `${usd(total)} from ${pedidos} paid orders`}
      build={build}
      fileName={es ? "ventas-por-dia" : "sales-by-day"}
      empty={total === 0}
      emptyText={es ? "Aún no hay ventas cobradas en estos días." : "No paid sales in these days yet."}
      downloadLabel={es ? "Descargar imagen" : "Download image"}
    />
  );
}

export function CategoryChart({ title, rows, locale }: { title: string; rows: { label: string; total: number }[]; locale: Locale }) {
  const es = locale === "es";
  const build = useCallback((t: Tema): ChartConfiguration => (({
    type: "doughnut",
    data: { labels: rows.map((r) => r.label), datasets: [{ data: rows.map((r) => r.total), backgroundColor: rows.map((_, i) => t.series[i % t.series.length]), borderColor: t.fondo, borderWidth: 2 }] },
    options: {
      cutout: "62%",
      plugins: {
        legend: { position: "right", labels: { color: t.texto, boxWidth: 10, boxHeight: 10, usePointStyle: true } },
        tooltip: { callbacks: { label: (ctx) => ` ${ctx.label}: ${usd(Number(ctx.parsed))}` } }
      }
    }
  }) satisfies ChartConfiguration<"doughnut">) as unknown as ChartConfiguration, [rows]);
  return (
    <ChartCard
      title={title}
      build={build}
      fileName={es ? "ventas-por-categoria" : "sales-by-category"}
      empty={!rows.length}
      emptyText={es ? "Sin ventas este mes." : "No sales this month."}
      downloadLabel={es ? "Descargar imagen" : "Download image"}
    />
  );
}
