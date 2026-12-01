import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

type Column = { label: string; width: number };

type PdfTableInput = {
  title: string;
  subtitle?: string;
  columns: Column[];
  rows: string[][];
  filename: string;
};

const PAGE_WIDTH = 842;
const PAGE_HEIGHT = 595;
const MARGIN = 36;
const TABLE_WIDTH = PAGE_WIDTH - MARGIN * 2;

function clean(value: unknown) {
  return String(value ?? "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "?");
}

function fit(text: string, font: { widthOfTextAtSize: (text: string, size: number) => number }, size: number, width: number) {
  const value = clean(text).replace(/\s+/g, " ").trim();
  if (font.widthOfTextAtSize(value, size) <= width) return value;
  let cut = value;
  while (cut.length > 1 && font.widthOfTextAtSize(`${cut}...`, size) > width) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}...`;
}

export async function createTablePdf({ title, subtitle, columns, rows, filename }: PdfTableInput) {
  const doc = await PDFDocument.create();
  doc.setTitle(title);
  doc.setAuthor("Yahi@rte");
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const totalWeight = columns.reduce((sum, column) => sum + column.width, 0) || 1;
  const widths = columns.map((column) => (column.width / totalWeight) * TABLE_WIDTH);
  const rowHeight = 19;
  const headerHeight = 24;

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  const drawHeader = (first: boolean) => {
    page.drawText(clean(first ? title : `${title} (continuación)`), { x: MARGIN, y, size: first ? 17 : 13, font: bold, color: rgb(0.07, 0.07, 0.07) });
    y -= first ? 20 : 18;
    if (first && subtitle) {
      page.drawText(clean(subtitle), { x: MARGIN, y, size: 8.5, font: regular, color: rgb(0.38, 0.36, 0.34) });
      y -= 18;
    }
    page.drawText(clean(`Generado ${new Date().toLocaleString("es-ES")}`), { x: MARGIN, y, size: 7.5, font: regular, color: rgb(0.45, 0.43, 0.41) });
    y -= 20;
    let x = MARGIN;
    page.drawRectangle({ x: MARGIN, y: y - 5, width: TABLE_WIDTH, height: headerHeight, color: rgb(0.12, 0.12, 0.12) });
    columns.forEach((column, index) => {
      page.drawText(clean(column.label), { x: x + 5, y: y + 3, size: 8, font: bold, color: rgb(1, 1, 1) });
      x += widths[index];
    });
    y -= headerHeight - 1;
  };

  const newPage = () => {
    page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = PAGE_HEIGHT - MARGIN;
    drawHeader(false);
  };

  drawHeader(true);
  rows.forEach((row, rowIndex) => {
    if (y < MARGIN + 28) newPage();
    if (rowIndex % 2 === 0) {
      page.drawRectangle({ x: MARGIN, y: y - 4, width: TABLE_WIDTH, height: rowHeight, color: rgb(0.97, 0.96, 0.94) });
    }
    let x = MARGIN;
    columns.forEach((column, index) => {
      const value = fit(row[index] ?? "", regular, 7.7, widths[index] - 10);
      page.drawText(value, { x: x + 5, y: y + 1, size: 7.7, font: regular, color: rgb(0.16, 0.15, 0.14) });
      x += widths[index];
    });
    y -= rowHeight;
  });

  if (rows.length === 0) {
    page.drawText("Sin datos", { x: MARGIN + 8, y: y - 2, size: 9, font: regular, color: rgb(0.45, 0.43, 0.41) });
  }

  const pages = doc.getPages();
  pages.forEach((current, index) => {
    current.drawText(`${index + 1} / ${pages.length}`, { x: PAGE_WIDTH - MARGIN - 30, y: 18, size: 7.5, font: regular, color: rgb(0.45, 0.43, 0.41) });
  });

  const bytes = await doc.save();
  return { bytes: Buffer.from(bytes), filename };
}
