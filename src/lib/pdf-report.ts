import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFImage, type PDFPage, type RGB } from "pdf-lib";

/**
 * Maquetador de informes PDF del panel con la imagen de Yahi@rte: cabecera con logo, título y período,
 * tarjetas de indicadores, gráfico de barras y tablas con columnas alineadas que siguen en la página
 * siguiente repitiendo la cabecera. Todo con fuentes estándar (sin descargas).
 */

export type ReportColumn = { label: string; width: number; align?: "left" | "right" | "center" };
export type ReportKpi = { label: string; value: string; hint?: string; tone?: "success" | "warning" | "primary" };

export const pdfColors = {
  ink: rgb(0.137, 0.102, 0.122),
  muted: rgb(0.431, 0.353, 0.388),
  primary: rgb(0.784, 0.086, 0.482),
  primaryDark: rgb(0.482, 0.118, 0.294),
  blush: rgb(0.965, 0.843, 0.89),
  cream: rgb(1, 0.969, 0.98),
  zebra: rgb(0.992, 0.965, 0.976),
  line: rgb(0.906, 0.851, 0.875),
  white: rgb(1, 1, 1),
  success: rgb(0.184, 0.42, 0.29),
  warning: rgb(0.718, 0.475, 0.122)
};

export const cleanPdf = (value: unknown) =>
  String(value ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/∞/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "?");

const fit = (font: PDFFont, value: string, size: number, width: number) => {
  let text = cleanPdf(value).replace(/\s+/g, " ").trim();
  if (font.widthOfTextAtSize(text, size) <= width) return text;
  while (text.length > 1 && font.widthOfTextAtSize(`${text}...`, size) > width) text = text.slice(0, -1);
  return `${text.trimEnd()}...`;
};

export async function createReport({
  title,
  subtitle,
  landscape = false
}: {
  title: string;
  subtitle?: string;
  landscape?: boolean;
}) {
  const W = landscape ? 841.89 : 595.28;
  const H = landscape ? 595.28 : 841.89;
  const M = 36;
  const CW = W - M * 2;
  const BOTTOM = 52;
  const doc = await PDFDocument.create();
  doc.setTitle(cleanPdf(title));
  doc.setAuthor("Yahi@rte");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  let logo: PDFImage | null = null;
  try {
    logo = await doc.embedPng(await readFile(path.join(process.cwd(), "public", "brand", "logo-rosa-ticket.png")));
  } catch {
    logo = null;
  }
  const generated = new Intl.DateTimeFormat("es-ES", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Havana" }).format(new Date());

  let page: PDFPage = doc.addPage([W, H]);
  let y = H - M;

  const text = (value: string, x: number, yy: number, size: number, font: PDFFont = regular, color: RGB = pdfColors.ink) =>
    page.drawText(cleanPdf(value), { x, y: yy, size, font, color });
  const textRight = (value: string, right: number, yy: number, size: number, font: PDFFont = regular, color: RGB = pdfColors.ink) =>
    text(value, right - font.widthOfTextAtSize(cleanPdf(value), size), yy, size, font, color);

  const header = (first: boolean) => {
    page.drawRectangle({ x: 0, y: H - 5, width: W, height: 5, color: pdfColors.primary });
    if (first) {
      const size = 46;
      if (logo) page.drawImage(logo, { x: M, y: y - size + 6, width: size * (logo.width / logo.height), height: size });
      const x = M + (logo ? size + 10 : 0);
      text(title, x, y - 14, 16, bold);
      if (subtitle) {
        // Si no cabe en una línea, la parte tras el último « · » pasa a la segunda.
        const max = CW - 170 - (x - M);
        const cut = subtitle.lastIndexOf(" · ");
        if (regular.widthOfTextAtSize(cleanPdf(subtitle), 8.5) > max && cut > 0) {
          text(fit(regular, subtitle.slice(0, cut), 8.5, max), x, y - 28, 8.5, regular, pdfColors.primaryDark);
          text(fit(regular, subtitle.slice(cut + 3), 7.6, max), x, y - 39, 7.6, regular, pdfColors.muted);
        } else text(fit(regular, subtitle, 8.5, max), x, y - 28, 8.5, regular, pdfColors.primaryDark);
      }
      textRight("Yahi@rte", W - M, y - 12, 10, bold, pdfColors.primary);
      textRight("Decoración & Eventos", W - M, y - 24, 7.5, regular, pdfColors.muted);
      textRight(`Generado: ${generated}`, W - M, y - 35, 7.2, regular, pdfColors.muted);
      y -= 52;
    } else {
      text(`${title} (continuación)`, M, y - 8, 9, bold, pdfColors.primaryDark);
      y -= 22;
    }
    page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.8, color: pdfColors.primary });
    y -= 16;
  };

  const newPage = () => {
    page = doc.addPage([W, H]);
    y = H - M;
    header(false);
  };
  const ensure = (height: number) => {
    if (y - height < BOTTOM) newPage();
  };

  header(true);

  const api = {
    get y() {
      return y;
    },
    width: CW,

    section(name: string, note?: string) {
      ensure(60);
      text(name.toUpperCase(), M, y - 2, 8.5, bold, pdfColors.primaryDark);
      if (note) textRight(note, W - M, y - 2, 7.2, regular, pdfColors.muted);
      y -= 14;
    },

    kpis(items: ReportKpi[], perRow = 4) {
      const gap = 10;
      const w = (CW - gap * (perRow - 1)) / perRow;
      const h = 50;
      for (let start = 0; start < items.length; start += perRow) {
        ensure(h + 10);
        items.slice(start, start + perRow).forEach((kpi, index) => {
          const x = M + index * (w + gap);
          page.drawRectangle({ x, y: y - h, width: w, height: h, color: pdfColors.cream, borderColor: pdfColors.line, borderWidth: 0.6 });
          page.drawRectangle({ x, y: y - h, width: 3, height: h, color: kpi.tone === "success" ? pdfColors.success : kpi.tone === "warning" ? pdfColors.warning : pdfColors.primary });
          text(fit(regular, kpi.label, 7.4, w - 18), x + 10, y - 14, 7.4, regular, pdfColors.muted);
          text(fit(bold, kpi.value, 14, w - 18), x + 10, y - 32, 14, bold);
          if (kpi.hint) text(fit(regular, kpi.hint, 6.8, w - 18), x + 10, y - 43, 6.8, regular, pdfColors.muted);
        });
        y -= h + 10;
      }
      y -= 6;
    },

    bars(points: { label: string; value: number; display: string }[], height = 120) {
      if (points.length === 0) return;
      ensure(height + 30);
      const max = Math.max(1, ...points.map((point) => point.value));
      const top = y - 8;
      const baseY = top - height;
      page.drawLine({ start: { x: M, y: baseY }, end: { x: W - M, y: baseY }, thickness: 0.6, color: pdfColors.line });
      const slot = CW / points.length;
      const barW = Math.max(2, Math.min(34, slot * 0.62));
      const every = Math.ceil(points.length / 16);
      points.forEach((point, index) => {
        const h = Math.max(point.value > 0 ? 2 : 0, (point.value / max) * (height - 16));
        const x = M + index * slot + (slot - barW) / 2;
        page.drawRectangle({ x, y: baseY, width: barW, height: h, color: pdfColors.primary, opacity: 0.85 });
        if (points.length <= 16 && point.value > 0) {
          const v = cleanPdf(point.display);
          const size = 6.4;
          text(v, x + barW / 2 - regular.widthOfTextAtSize(v, size) / 2, baseY + h + 3, size, regular, pdfColors.muted);
        }
        if (index % every === 0) {
          const l = cleanPdf(point.label);
          text(l, x + barW / 2 - regular.widthOfTextAtSize(l, 6.4) / 2, baseY - 10, 6.4, regular, pdfColors.muted);
        }
      });
      y = baseY - 24;
    },

    table(columns: ReportColumn[], rows: string[][], options: { empty?: string; totals?: string[] } = {}) {
      const total = columns.reduce((sum, column) => sum + column.width, 0) || 1;
      const widths = columns.map((column) => (column.width / total) * CW);
      const PAD = 6;
      const rowH = 17;
      const headH = 19;
      const drawHead = () => {
        page.drawRectangle({ x: M, y: y - headH, width: CW, height: headH, color: pdfColors.ink });
        let x = M;
        columns.forEach((column, index) => {
          const label = fit(bold, column.label, 7.3, widths[index] - PAD * 2);
          if (column.align === "right") textRight(label, x + widths[index] - PAD, y - 12.5, 7.3, bold, pdfColors.white);
          else if (column.align === "center") text(label, x + widths[index] / 2 - bold.widthOfTextAtSize(label, 7.3) / 2, y - 12.5, 7.3, bold, pdfColors.white);
          else text(label, x + PAD, y - 12.5, 7.3, bold, pdfColors.white);
          x += widths[index];
        });
        y -= headH;
      };
      const drawRow = (row: string[], index: number, strong = false) => {
        if (y - rowH < BOTTOM) {
          newPage();
          drawHead();
        }
        if (strong) page.drawRectangle({ x: M, y: y - rowH, width: CW, height: rowH, color: pdfColors.blush });
        else if (index % 2 === 1) page.drawRectangle({ x: M, y: y - rowH, width: CW, height: rowH, color: pdfColors.zebra });
        let x = M;
        const font = strong ? bold : regular;
        columns.forEach((column, col) => {
          const value = fit(font, row[col] ?? "", 7.8, widths[col] - PAD * 2);
          if (column.align === "right") textRight(value, x + widths[col] - PAD, y - 11.5, 7.8, font);
          else if (column.align === "center") text(value, x + widths[col] / 2 - font.widthOfTextAtSize(value, 7.8) / 2, y - 11.5, 7.8, font);
          else text(value, x + PAD, y - 11.5, 7.8, font);
          x += widths[col];
        });
        y -= rowH;
        page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.4, color: pdfColors.line });
      };
      ensure(headH + rowH * 2);
      drawHead();
      if (rows.length === 0) {
        text(options.empty ?? "Sin datos en el período.", M + PAD, y - 12, 8, regular, pdfColors.muted);
        y -= rowH + 2;
      }
      rows.forEach((row, index) => drawRow(row, index));
      if (options.totals) drawRow(options.totals, 0, true);
      y -= 16;
    },

    lines(pairs: [string, string, boolean?][], width = 260) {
      ensure(pairs.length * 15 + 10);
      for (const [key, value, strong] of pairs) {
        if (strong) page.drawLine({ start: { x: M, y: y + 1 }, end: { x: M + width, y: y + 1 }, thickness: 0.6, color: pdfColors.line });
        text(key, M, y - 10, 8.2, strong ? bold : regular, strong ? pdfColors.ink : pdfColors.muted);
        textRight(value, M + width, y - 10, 8.2, strong ? bold : regular, strong ? pdfColors.primaryDark : pdfColors.ink);
        y -= 15;
      }
      y -= 10;
    },

    async save() {
      const pages = doc.getPages();
      pages.forEach((current, index) => {
        current.drawLine({ start: { x: M, y: 34 }, end: { x: W - M, y: 34 }, thickness: 0.5, color: pdfColors.line });
        current.drawText(cleanPdf(`Yahi@rte · ${title} · Uso interno`), { x: M, y: 22, size: 6.8, font: regular, color: pdfColors.muted });
        const label = `Página ${index + 1} de ${pages.length}`;
        current.drawText(label, { x: W - M - regular.widthOfTextAtSize(label, 6.8), y: 22, size: 6.8, font: regular, color: pdfColors.muted });
      });
      return Buffer.from(await doc.save());
    }
  };
  return api;
}
