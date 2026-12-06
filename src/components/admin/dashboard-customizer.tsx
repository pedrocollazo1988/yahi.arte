"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";

const widgets = [
  ["dashboard-stats", "Resumen"],
  ["dashboard-today", "Hoy"],
  ["dashboard-alerts", "Alertas"],
  ["dashboard-charts", "Gráficos"],
  ["dashboard-calendar", "Calendario"],
  ["dashboard-tasks", "Tareas"]
] as const;

export function DashboardCustomizer() {
  const [hidden, setHidden] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("yahi_admin_dashboard_hidden");
    if (!saved) return;
    try {
      const values = JSON.parse(saved) as string[];
      setHidden(values);
      values.forEach((id) => document.getElementById(id)?.classList.add("hidden"));
    } catch {
      // ignore malformed local preferences
    }
  }, []);

  const toggle = (id: string) => {
    const next = hidden.includes(id) ? hidden.filter((item) => item !== id) : [...hidden, id];
    setHidden(next);
    localStorage.setItem("yahi_admin_dashboard_hidden", JSON.stringify(next));
    document.getElementById(id)?.classList.toggle("hidden", next.includes(id));
  };

  return (
    <details className="relative">
      <summary className="flex h-9 cursor-pointer list-none items-center gap-2 rounded-full border border-ink/10 bg-white px-3 text-xs font-semibold text-ink/70 dark:border-white/10 dark:bg-white/5 dark:text-white/65 [&::-webkit-details-marker]:hidden">
        <SlidersHorizontal className="h-3.5 w-3.5" /> Personalizar
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-56 rounded-2xl border border-ink/10 bg-white p-2 shadow-xl dark:border-white/10 dark:bg-night-raised">
        {widgets.map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => toggle(id)}
            className={cn("flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs", hidden.includes(id) ? "text-muted line-through dark:text-white/50" : "text-ink/70 dark:text-white/65")}
          >
            {label}
            <span className={cn("h-3 w-3 rounded-full border", hidden.includes(id) ? "border-ink/20 dark:border-white/20" : "border-copper bg-copper")} />
          </button>
        ))}
      </div>
    </details>
  );
}
