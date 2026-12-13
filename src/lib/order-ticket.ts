import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont } from "pdf-lib";
import QRCode from "qrcode";
import { statusLabel } from "@/lib/status-labels";

type TicketItem = {
  name: string;
  quantity: number;
  unitPriceUsd: unknown;
  cardMessage?: string | null;
};

type TicketOrder = {
  code: string;
  createdAt: Date;
  status: string;
  paymentStatus: string;
  buyerName: string;
  buyerEmail?: string | null;
  buyerPhone: string;
  recipientName?: string | null;
  recipientPhone?: string | null;
  address?: string | null;
  deliveryDate?: Date | null;
  notesCustomer?: string | null;
  fulfillment?: string | null;
  timeSlot?: string | null;
  couponCode?: string | null;
  buyerIdCard?: string | null;
  depositPercent?: number | null;
  depositUsd?: unknown;
  subtotalUsd: unknown;
  discountUsd: unknown;
  shippingUsd: unknown;
  taxUsd: unknown;
  totalUsd: unknown;
  items: TicketItem[];
  payments: { amountUsd: unknown; status: string; reference?: string | null; method: { nameEs: string; nameEn: string } }[];
  customer?: { name: string } | null;
  province?: { name: string } | null;
  municipality?: { name: string } | null;
  slot?: { name: string } | null;
};

type TicketInput = {
  order: TicketOrder;
  locale: "es" | "en";
  verificationUrl: string;
  business?: { name: string; email: string; phone: string; phone2?: string; address: string; whatsapp: string };
};

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 40;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const colors = {
  ink: rgb(0.137, 0.102, 0.122),
  muted: rgb(0.431, 0.353, 0.388),
  primary: rgb(0.784, 0.086, 0.482),
  primaryDark: rgb(0.62, 0.063, 0.384),
  blush: rgb(0.965, 0.843, 0.89),
  cream: rgb(1, 0.969, 0.98),
  line: rgb(0.906, 0.851, 0.875),
  zebra: rgb(0.992, 0.965, 0.976),
  white: rgb(1, 1, 1),
  success: rgb(0.184, 0.42, 0.29),
  warning: rgb(0.718, 0.475, 0.122)
};

const money = (value: unknown) => `$${Number(value ?? 0).toFixed(2)}`;
const clean = (value: unknown) =>
  String(value ?? "")
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "?");

const dateText = (value: Date | null | undefined, locale: "es" | "en") =>
  value ? new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en", { dateStyle: "medium", timeStyle: "short", timeZone: "America/Havana" }).format(value) : "-";

const fit = (font: PDFFont, value: string, size: number, width: number) => {
  let text = clean(value).replace(/\s+/g, " ").trim();
  if (font.widthOfTextAtSize(text, size) <= width) return text;
  while (text.length > 1 && font.widthOfTextAtSize(`${text}...`, size) > width) text = text.slice(0, -1);
  return `${text.trimEnd()}...`;
};

function wrap(font: PDFFont, value: string, size: number, width: number) {
  const words = clean(value).split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) <= width) current = next;
    else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}


const dayText = (value: Date | null | undefined, locale: "es" | "en") =>
  value ? new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en", { weekday: "short", day: "2-digit", month: "short", year: "numeric", timeZone: "America/Havana" }).format(value) : "";

/**
 * Ticket / proforma en A4 con maquetación de factura: cabecera con datos del negocio, recuadro con
 * número y fecha, fichas de cliente y entrega, tabla con columnas fijas (números alineados a la
 * derecha y filas de alto variable), totales en bloque y pie con QR de verificación.
 */
export async function createOrderTicketPdf({ order, locale, verificationUrl, business }: TicketInput) {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const italic = await doc.embedFont(StandardFonts.HelveticaOblique);
  const logoBytes =
    (await readFile(path.join(process.cwd(), "public", "brand", "logo-rosa-ticket.png")).catch(() => null)) ??
    (await readFile(path.join(process.cwd(), "public", "logo.png")).catch(() => null));
  const logo = logoBytes ? await doc.embedPng(logoBytes).catch(() => null) : null;
  const qrBytes = await QRCode.toBuffer(verificationUrl, { margin: 0, width: 240, color: { dark: "#231A1F", light: "#FFFFFF" } }).catch(() => null);
  const qr = qrBytes ? await doc.embedPng(qrBytes).catch(() => null) : null;

  const es = locale === "es";
  const paid = order.paymentStatus === "PAID";
  const pickup = order.fulfillment === "pickup";
  const biz = {
    name: business?.name || "Yahi@rte",
    address: business?.address || "Artemisa, Cuba",
    phone: [business?.phone, business?.phone2].filter(Boolean).join(" / "),
    email: business?.email || "",
    whatsapp: business?.whatsapp || process.env.NEXT_PUBLIC_WHATSAPP || "5353221563"
  };
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/^https?:\/\//, "").replace(/\/$/, "");
  const copy = es
    ? {
        title: paid ? "TICKET DE VENTA" : "PROFORMA DE PEDIDO",
        subtitle: "Decoración & Eventos",
        code: "Nº de pedido", date: "Fecha", status: "Estado", payment: "Pago",
        customer: "Cliente", delivery: pickup ? "Recogida en el local" : "Entrega a domicilio",
        recipient: "Recibe", when: "Fecha de entrega",
        num: "#", description: "Descripción", qty: "Cant.", unit: "Precio unit.", total: "Importe",
        subtotal: "Subtotal", discount: "Descuento", shipping: "Envío", tax: "Impuestos", grandTotal: "TOTAL",
        paymentTitle: "Forma de pago", noPayment: "Pendiente de cobro",
        notes: "Nota del cliente", card: "Dedicatoria",
        verify: "Escanea para verificar", fiscal: "Documento no fiscal. No sustituye una factura oficial.",
        thanks: "Gracias por confiar en Yahi@rte.", page: "Página", continued: "continuación",
        currency: "Importes en USD"
      }
    : {
        title: paid ? "SALES RECEIPT" : "ORDER PROFORMA",
        subtitle: "Decor & Events",
        code: "Order no.", date: "Date", status: "Status", payment: "Payment",
        customer: "Customer", delivery: pickup ? "Store pickup" : "Home delivery",
        recipient: "Recipient", when: "Delivery date",
        num: "#", description: "Description", qty: "Qty", unit: "Unit price", total: "Amount",
        subtotal: "Subtotal", discount: "Discount", shipping: "Shipping", tax: "Tax", grandTotal: "TOTAL",
        paymentTitle: "Payment method", noPayment: "Awaiting payment",
        notes: "Customer note", card: "Gift message",
        verify: "Scan to verify", fiscal: "Non-fiscal document. It does not replace an official invoice.",
        thanks: "Thank you for trusting Yahi@rte.", page: "Page", continued: "continued",
        currency: "Amounts in USD"
      };

  const RIGHT = PAGE_WIDTH - MARGIN;
  const FOOTER_TOP = 70;
  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  const text = (value: string, x: number, yy: number, size: number, font: PDFFont = regular, color = colors.ink) =>
    page.drawText(clean(value), { x, y: yy, size, font, color });
  const textRight = (value: string, right: number, yy: number, size: number, font: PDFFont = regular, color = colors.ink) =>
    text(value, right - font.widthOfTextAtSize(clean(value), size), yy, size, font, color);
  const textCenter = (value: string, center: number, yy: number, size: number, font: PDFFont = regular, color = colors.ink) =>
    text(value, center - font.widthOfTextAtSize(clean(value), size) / 2, yy, size, font, color);
  const label = (value: string, x: number, yy: number, color = colors.primaryDark) => text(value.toUpperCase(), x, yy, 6.8, bold, color);
  const hr = (yy: number, x1 = MARGIN, x2 = RIGHT, color = colors.line, thickness = 0.6) =>
    page.drawLine({ start: { x: x1, y: yy }, end: { x: x2, y: yy }, thickness, color });

  // ── Cabecera ────────────────────────────────────────────────────────────
  page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 6, width: PAGE_WIDTH, height: 6, color: colors.primary });
  const logoSize = 64;
  if (logo) page.drawImage(logo, { x: MARGIN, y: y - logoSize + 4, width: logoSize * (logo.width / logo.height), height: logoSize });
  const bx = MARGIN + (logo ? logoSize + 12 : 0);
  text("Yahi@rte", bx, y - 16, 19, bold);
  text(copy.subtitle, bx, y - 29, 8.5, regular, colors.primaryDark);
  const contact = [biz.address, biz.phone && `Tel. ${biz.phone}`, `WhatsApp +${biz.whatsapp}`].filter(Boolean).join("  ·  ");
  // Recuadro del documento (derecha)
  const boxW = 196;
  const boxX = RIGHT - boxW;
  const infoW = boxX - bx - 14;
  [biz.address, [biz.phone && `Tel. ${biz.phone}`, `WhatsApp +${biz.whatsapp}`].filter(Boolean).join("  ·  "), biz.email]
    .filter(Boolean)
    .forEach((line, index) => text(fit(regular, line, 7.4, infoW), bx, y - 43 - index * 10, 7.4, regular, colors.muted));
  textRight(copy.title, RIGHT, y - 14, 14, bold, colors.primary);
  const meta: [string, string, ReturnType<typeof rgb>?][] = [
    [copy.code, order.code],
    [copy.date, dateText(order.createdAt, locale)],
    [copy.status, statusLabel(order.status, locale)],
    [copy.payment, statusLabel(order.paymentStatus, locale), paid ? colors.success : colors.warning]
  ];
  const metaTop = y - 24;
  const metaRow = 13;
  page.drawRectangle({ x: boxX, y: metaTop - meta.length * metaRow - 6, width: boxW, height: meta.length * metaRow + 6, color: colors.cream, borderColor: colors.line, borderWidth: 0.6 });
  meta.forEach(([key, value, tone], index) => {
    const ry = metaTop - 12 - index * metaRow;
    text(key, boxX + 8, ry, 7.6, regular, colors.muted);
    textRight(fit(bold, value, 8, boxW - 80), RIGHT - 8, ry, 8, bold, tone ?? colors.ink);
  });
  y = Math.min(y - logoSize - 2, metaTop - meta.length * metaRow - 6) - 12;
  hr(y, MARGIN, RIGHT, colors.primary, 0.9);
  y -= 16;

  // ── Cliente y entrega ───────────────────────────────────────────────────
  const gap = 14;
  const colW = (CONTENT_WIDTH - gap) / 2;
  const customerLines: [string, PDFFont, number, ReturnType<typeof rgb>][] = [
    [order.customer?.name ?? order.buyerName, bold, 9.5, colors.ink],
    [[order.buyerPhone ? `Tel. ${order.buyerPhone}` : "", order.buyerIdCard ? `CI ${order.buyerIdCard}` : ""].filter(Boolean).join("  ·  "), regular, 8, colors.muted],
    [order.buyerEmail ?? "", regular, 8, colors.muted]
  ];
  const place = pickup
    ? [biz.address]
    : [order.address, [order.municipality?.name, order.province?.name].filter(Boolean).join(", ")].filter(Boolean) as string[];
  const deliveryLines: [string, PDFFont, number, ReturnType<typeof rgb>][] = [];
  place.forEach((value, index) => wrap(regular, value, 8, colW - 20).slice(0, 2).forEach((line) => deliveryLines.push([line, index === 0 ? bold : regular, index === 0 ? 8.6 : 8, index === 0 ? colors.ink : colors.muted])));
  const when = [dayText(order.deliveryDate, locale), order.slot?.name ?? order.timeSlot].filter(Boolean).join(" · ");
  if (when) deliveryLines.push([`${copy.when}: ${when}`, regular, 8, colors.muted]);
  if (order.recipientName) deliveryLines.push([`${copy.recipient}: ${order.recipientName}${order.recipientPhone ? ` · ${order.recipientPhone}` : ""}`, regular, 8, colors.muted]);

  const rowsIn = (lines: [string, PDFFont, number, ReturnType<typeof rgb>][]) => lines.filter(([value]) => value).length;
  const cardH = 30 + Math.max(rowsIn(customerLines), rowsIn(deliveryLines), 2) * 12;
  const drawCard = (x: number, title: string, lines: [string, PDFFont, number, ReturnType<typeof rgb>][]) => {
    page.drawRectangle({ x, y: y - cardH, width: colW, height: cardH, borderColor: colors.line, borderWidth: 0.7, color: colors.white });
    page.drawRectangle({ x, y: y - 3, width: colW, height: 3, color: colors.blush });
    label(title, x + 10, y - 17);
    let ly = y - 31;
    for (const [value, font, size, color] of lines) {
      if (!value) continue;
      text(fit(font, value, size, colW - 20), x + 10, ly, size, font, color);
      ly -= 12;
    }
  };
  drawCard(MARGIN, copy.customer, customerLines);
  drawCard(MARGIN + colW + gap, copy.delivery, deliveryLines);
  y -= cardH + 20;

  // ── Tabla de productos ─────────────────────────────────────────────────
  const col = {
    num: { x: MARGIN, w: 24 },
    desc: { x: MARGIN + 24, w: CONTENT_WIDTH - 24 - 44 - 78 - 82 },
    qty: { x: RIGHT - 82 - 78 - 44, w: 44 },
    unit: { x: RIGHT - 82 - 78, w: 78 },
    total: { x: RIGHT - 82, w: 82 }
  };
  const PAD = 8;
  const headerH = 20;
  const drawTableHeader = () => {
    page.drawRectangle({ x: MARGIN, y: y - headerH, width: CONTENT_WIDTH, height: headerH, color: colors.ink });
    const ty = y - 13.5;
    textCenter(copy.num, col.num.x + col.num.w / 2, ty, 7.4, bold, colors.white);
    text(copy.description, col.desc.x + PAD, ty, 7.4, bold, colors.white);
    textCenter(copy.qty, col.qty.x + col.qty.w / 2, ty, 7.4, bold, colors.white);
    textRight(copy.unit, col.unit.x + col.unit.w - PAD, ty, 7.4, bold, colors.white);
    textRight(copy.total, col.total.x + col.total.w - PAD, ty, 7.4, bold, colors.white);
    y -= headerH;
  };
  const newPage = () => {
    page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = PAGE_HEIGHT - MARGIN;
    page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 6, width: PAGE_WIDTH, height: 6, color: colors.primary });
    text(`${copy.title} · ${order.code} (${copy.continued})`, MARGIN, y - 8, 9, bold, colors.primaryDark);
    y -= 26;
  };

  drawTableHeader();
  const items = order.items.length ? order.items : [{ name: "-", quantity: 0, unitPriceUsd: 0, cardMessage: null }];
  items.forEach((item, index) => {
    const nameLines = wrap(regular, item.name, 8.6, col.desc.w - PAD * 2).slice(0, 3);
    const noteLines = item.cardMessage ? wrap(italic, `${copy.card}: "${item.cardMessage}"`, 7.4, col.desc.w - PAD * 2).slice(0, 2) : [];
    const rowH = 10 + nameLines.length * 11 + noteLines.length * 9.5 + (noteLines.length ? 2 : 0);
    if (y - rowH < FOOTER_TOP + 30) {
      newPage();
      drawTableHeader();
    }
    if (index % 2 === 1) page.drawRectangle({ x: MARGIN, y: y - rowH, width: CONTENT_WIDTH, height: rowH, color: colors.zebra });
    const first = y - 13;
    textCenter(String(index + 1), col.num.x + col.num.w / 2, first, 8, regular, colors.muted);
    nameLines.forEach((line, lineIndex) => text(line, col.desc.x + PAD, first - lineIndex * 11, 8.6, regular));
    noteLines.forEach((line, lineIndex) => text(line, col.desc.x + PAD, first - nameLines.length * 11 - 1 - lineIndex * 9.5, 7.4, italic, colors.primaryDark));
    if (item.quantity) {
      textCenter(String(item.quantity), col.qty.x + col.qty.w / 2, first, 8.6);
      textRight(money(item.unitPriceUsd), col.unit.x + col.unit.w - PAD, first, 8.6);
      textRight(money(Number(item.unitPriceUsd) * item.quantity), col.total.x + col.total.w - PAD, first, 8.6, bold);
    }
    y -= rowH;
    hr(y);
  });

  // ── Totales + forma de pago ─────────────────────────────────────────────
  const totals: [string, string][] = [[copy.subtotal, money(order.subtotalUsd)]];
  if (Number(order.discountUsd) > 0) totals.push([`${copy.discount}${order.couponCode ? ` (${order.couponCode})` : ""}`, `-${money(order.discountUsd)}`]);
  totals.push([copy.shipping, pickup && !Number(order.shippingUsd) ? (es ? "Gratis" : "Free") : money(order.shippingUsd)]);
  if (Number(order.taxUsd) > 0) totals.push([copy.tax, money(order.taxUsd)]);
  const deposit = Number(order.depositPercent ?? 0) > 0 ? Number(order.depositUsd ?? 0) : 0;
  const totalsH = totals.length * 15 + 34 + (deposit ? 30 : 0);
  const paymentLines = order.payments.slice(0, 4).map((payment) =>
    [es ? payment.method.nameEs : payment.method.nameEn, statusLabel(payment.status, locale), money(payment.amountUsd), payment.reference ?? ""].filter(Boolean).join(" · ")
  );
  const noteLines = order.notesCustomer ? wrap(regular, order.notesCustomer, 8, CONTENT_WIDTH - 230 - 20).slice(0, 4) : [];
  const leftH = 26 + Math.max(paymentLines.length, 1) * 12 + (noteLines.length ? 22 + noteLines.length * 11 : 0);
  const blockH = Math.max(totalsH, leftH);
  if (y - 14 - blockH < FOOTER_TOP + 96) newPage();
  y -= 14;

  const tW = 222;
  const tX = RIGHT - tW;
  let ty = y - 4;
  for (const [key, value] of totals) {
    ty -= 11;
    text(key, tX + 10, ty, 8.2, regular, colors.muted);
    textRight(value, RIGHT - PAD, ty, 8.2, regular, key.startsWith(copy.discount) ? colors.success : colors.ink);
    ty -= 4;
  }
  ty -= 6;
  page.drawRectangle({ x: tX, y: ty - 24, width: tW, height: 26, color: colors.primary });
  text(copy.grandTotal, tX + 10, ty - 15, 10, bold, colors.white);
  textRight(`${money(order.totalUsd)} USD`, RIGHT - PAD, ty - 15.5, 12, bold, colors.white);
  if (deposit) {
    const rest = Number(order.totalUsd) - deposit;
    text(es ? `Anticipo ${order.depositPercent} %` : `Deposit ${order.depositPercent}%`, tX + 10, ty - 39, 8.2, bold, colors.primaryDark);
    textRight(money(deposit), RIGHT - PAD, ty - 39, 8.2, bold, colors.primaryDark);
    text(es ? "Resto al entregar" : "Balance on delivery", tX + 10, ty - 52, 8.2, regular, colors.muted);
    textRight(money(rest), RIGHT - PAD, ty - 52, 8.2, regular, colors.ink);
    ty -= 30;
  }

  const lW = CONTENT_WIDTH - tW - 18;
  label(copy.paymentTitle, MARGIN, y - 15);
  let ly = y - 29;
  if (paymentLines.length === 0) {
    text(copy.noPayment, MARGIN, ly, 8.2, regular, colors.muted);
    ly -= 12;
  }
  for (const line of paymentLines) {
    text(fit(regular, line, 8.2, lW), MARGIN, ly, 8.2);
    ly -= 12;
  }
  if (noteLines.length) {
    ly -= 8;
    label(copy.notes, MARGIN, ly);
    ly -= 13;
    for (const line of noteLines) {
      text(line, MARGIN, ly, 8, italic, colors.muted);
      ly -= 11;
    }
  }

  // ── Cierre con QR (al pie de la última página) ─────────────────────────
  const closeTop = FOOTER_TOP + 84;
  hr(closeTop + 6);
  if (qr) {
    page.drawImage(qr, { x: RIGHT - 66, y: FOOTER_TOP + 12, width: 66, height: 66 });
    textRight(copy.verify, RIGHT - 74, FOOTER_TOP + 30, 7, regular, colors.muted);
    textRight(order.code, RIGHT - 74, FOOTER_TOP + 19, 7.4, bold, colors.ink);
  }
  text(copy.thanks, MARGIN, closeTop - 12, 10, bold, colors.primaryDark);
  text(copy.currency, MARGIN, closeTop - 27, 7.6, regular, colors.muted);
  text(fit(regular, contact, 7.6, CONTENT_WIDTH - 200), MARGIN, closeTop - 39, 7.6, regular, colors.muted);
  if (site) text(site, MARGIN, closeTop - 51, 7.6, bold, colors.primaryDark);

  const pages = doc.getPages();
  pages.forEach((current, index) => {
    current.drawLine({ start: { x: MARGIN, y: 50 }, end: { x: RIGHT, y: 50 }, thickness: 0.5, color: colors.line });
    current.drawText(clean(copy.fiscal), { x: MARGIN, y: 38, size: 6.8, font: regular, color: colors.muted });
    const pg = `${copy.page} ${index + 1} / ${pages.length}`;
    current.drawText(pg, { x: RIGHT - regular.widthOfTextAtSize(pg, 6.8), y: 38, size: 6.8, font: regular, color: colors.muted });
  });

  doc.setTitle(`${copy.title} ${order.code}`);
  doc.setAuthor("Yahi@rte");
  doc.setSubject(`${biz.name} · ${copy.subtitle}`);

  return Buffer.from(await doc.save());
}
