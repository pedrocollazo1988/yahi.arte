"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Chart, ChartConfiguration } from "chart.js";
import { Download } from "lucide-react";
import { aPng, cargarChart, fondoPlugin, temaDe, type Tema } from "./charts";
import { cn } from "@/lib/utils";

function useOscuro() {
  const [oscuro, setOscuro] = useState(false);
  useEffect(() => {
    const raiz = document.documentElement;
    const leer = () => setOscuro(raiz.classList.contains("dark"));
    leer();
    const obs = new MutationObserver(leer);
    obs.observe(raiz, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);
  return oscuro;
}

type Props = {
  title: string;
  hint?: string;
  build: (t: Tema) => ChartConfiguration;
  height?: number;
  fileName: string;
  empty?: boolean;
  emptyText?: string;
  extra?: ReactNode;
  downloadLabel?: string;
  className?: string;
};

export default function ChartCard({ title, hint, build, height = 240, fileName, empty, emptyText, extra, downloadLabel = "PNG", className }: Props) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const chart = useRef<Chart | null>(null);
  const oscuro = useOscuro();

  useEffect(() => {
    if (empty) return;
    let vivo = true;
    cargarChart().then(({ Chart }) => {
      if (!vivo || !lienzo.current) return;
      chart.current?.destroy();
      const tema = temaDe(oscuro);
      const cfg = build(tema);
      chart.current = new Chart(lienzo.current, {
        ...cfg,
        options: { ...cfg.options, responsive: true, maintainAspectRatio: false },
        plugins: [...(cfg.plugins ?? []), fondoPlugin(tema.fondo)]
      });
    });
    return () => { vivo = false; chart.current?.destroy(); chart.current = null; };
  }, [build, oscuro, empty]);

  async function descargar() {
    const { dataUrl } = await aPng(build);
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `${fileName}.png`;
    a.click();
  }

  return (
    <section className={cn("flex flex-col rounded-2xl border border-ink/8 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-night-raised", className)}>
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-serif text-xl text-ink dark:text-white">{title}</h2>
          {hint && <p className="mt-0.5 text-xs text-muted dark:text-white/55">{hint}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {extra}
          {!empty && (
            <button type="button" onClick={descargar} className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink/60 hover:bg-ink/5 dark:text-white/60 dark:hover:bg-white/10" title={downloadLabel} aria-label={`${downloadLabel}: ${title}`}>
              <Download className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
      {empty ? (
        <p className="grid flex-1 place-items-center py-10 text-sm text-muted dark:text-white/55">{emptyText}</p>
      ) : (
        <div className="relative" style={{ height }}>
          <canvas ref={lienzo} role="img" aria-label={title} />
        </div>
      )}
    </section>
  );
}
