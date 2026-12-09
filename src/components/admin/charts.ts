"use client";
// Chart.js registrado a mano (solo las piezas que usa el panel) y cargado bajo
// demanda: el resto del panel no paga sus ~60 KB.
import type { Chart, ChartConfiguration } from "chart.js";

// Paletas de la marca: verde bosque y dorado primero, luego tonos que se
// distinguen bien en claro (#ffffff) y en oscuro (#2e253c).
export const SERIES_CLARO = ["#5e3f8f", "#c27aa8", "#8f7cc0", "#7d55b0", "#a65b5b", "#5b6b8a"];
export const SERIES_OSCURO = ["#b69be0", "#d9c6f0", "#e3a6c8", "#9f86d6", "#d98c8c", "#9fb0d0"];

export type Tema = { oscuro: boolean; series: string[]; texto: string; suave: string; rejilla: string; fondo: string; neutro: string };
export const temaDe = (oscuro: boolean): Tema => ({
  oscuro,
  series: oscuro ? SERIES_OSCURO : SERIES_CLARO,
  texto: oscuro ? "#f3eef8" : "#2b2138",
  suave: oscuro ? "#c0b7cc" : "#6b6178",
  rejilla: oscuro ? "rgba(243,238,248,0.10)" : "rgba(43,33,56,0.07)",
  fondo: oscuro ? "#2e253c" : "#ffffff",
  neutro: oscuro ? "#6b7570" : "#a99fb6",
});

let cargado: Promise<typeof import("chart.js")> | null = null;
export function cargarChart() {
  cargado ??= import("chart.js").then((m) => {
    m.Chart.register(
      m.BarController, m.LineController, m.DoughnutController,
      m.BarElement, m.LineElement, m.PointElement, m.ArcElement,
      m.CategoryScale, m.LinearScale, m.Tooltip, m.Legend, m.Filler,
    );
    m.Chart.defaults.font.family = getComputedStyle(document.body).fontFamily || "system-ui, sans-serif";
    return m;
  });
  return cargado;
}

/** Pinta el fondo del lienzo: sin esto, el PNG exportado sale transparente. */
export const fondoPlugin = (color: string) => ({
  id: "fondo",
  beforeDraw(chart: Chart) {
    const { ctx, width, height } = chart;
    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  },
});

/** Renderiza la gráfica fuera de pantalla con el tema claro y devuelve un PNG. */
export async function aPng(construir: (t: Tema) => ChartConfiguration, ancho = 1200, alto = 560): Promise<{ dataUrl: string; jpeg: string; ancho: number; alto: number }> {
  const { Chart } = await cargarChart();
  const tema = temaDe(false);
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  lienzo.style.width = `${ancho}px`;
  lienzo.style.height = `${alto}px`;
  const cfg = construir(tema);
  // En el PDF la imagen se reduce a la mitad: letra más grande para que se lea.
  const tamano = Chart.defaults.font.size;
  Chart.defaults.font.size = Math.round(ancho / 70);
  const chart = new Chart(lienzo, {
    ...cfg,
    options: { ...cfg.options, responsive: false, animation: false, devicePixelRatio: 1 },
    plugins: [...(cfg.plugins ?? []), fondoPlugin("#ffffff")],
  });
  const dataUrl = chart.toBase64Image("image/png");
  const jpeg = chart.toBase64Image("image/jpeg", 0.88);
  chart.destroy();
  Chart.defaults.font.size = tamano;
  return { dataUrl, jpeg, ancho, alto };
}
