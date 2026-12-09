import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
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
};

const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const MARGIN = 42;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const colors = {
  ink: rgb(0.169, 0.129, 0.22),
  muted: rgb(0.42, 0.38, 0.47),
  primary: rgb(0.369, 0.247, 0.561),
  primaryDark: rgb(0.275, 0.188, 0.427),
  blush: rgb(0.937, 0.902, 0.969),
  cream: rgb(0.984, 0.973, 0.992),
  line: rgb(0.906, 0.863, 0.941),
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
  value ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value) : "—";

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

function drawWrapped(page: PDFPage, font: PDFFont, value: string, x: number, y: number, size: number, width: number, color = colors.ink, maxLines = 2) {
  const lines = wrap(font, value, size, width).slice(0, maxLines);
  lines.forEach((line, index) => page.drawText(line, { x, y: y - index * (size + 4), size, font, color }));
  return y - lines.length * (size + 4);
}

export async function createOrderTicketPdf({ order, locale, verificationUrl }: TicketInput) {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const logoBytes = await readFile(path.join(process.cwd(), "public", "logo.png")).catch(() => null);
  const logo = logoBytes ? await doc.embedPng(logoBytes).catch(() => null) : null;
  const qrBytes = await QRCode.toBuffer(verificationUrl, { margin: 1, width: 220, color: { dark: "#1B2420", light: "#FAF7F1" } }).catch(() => null);
  const qr = qrBytes ? await doc.embedPng(qrBytes).catch(() => null) : null;

  const es = locale === "es";
  const copy = es
    ? {
        title: order.paymentStatus === "PAID" ? "TICKET DE VENTA" : "PROFORMA DE PEDIDO",
        subtitle: "Yahi@rte Decoración & Eventos",
        code: "Pedido",
        date: "Fecha",
        status: "Estado",
        payment: "Pago",
        customer: "Cliente",
        recipient: "Destinatario",
        delivery: "Entrega",
        items: "Detalle",
        description: "Producto",
        qty: "Cant.",
        unit: "Precio",
        total: "Total",
        subtotal: "Subtotal",
        discount: "Descuento",
        shipping: "Envío",
        tax: "Impuestos",
        grandTotal: "Total",
        method: "Método",
        reference: "Referencia",
        notes: "Nota del cliente",
        card: "Dedicatoria",
        verify: "Verifica este ticket",
        fiscal: "Documento no fiscal. No sustituye una factura oficial.",
        thanks: "Gracias por elegir Yahi@rte.",
        address: "La Habana, Cuba",
        page: "Página"
      }
    : {
        title: order.paymentStatus === "PAID" ? "SALES RECEIPT" : "ORDER PROFORMA",
        subtitle: "Yahi@rte Decor & Events",
        code: "Order",
        date: "Date",
        status: "Status",
        payment: "Payment",
        customer: "Customer",
        recipient: "Recipient",
        delivery: "Delivery",
        items: "Items",
        description: "Product",
        qty: "Qty",
        unit: "Price",
        total: "Total",
        subtotal: "Subtotal",
        discount: "Discount",
        shipping: "Shipping",
        tax: "Tax",
        grandTotal: "Total",
        method: "Method",
        reference: "Reference",
        notes: "Customer note",
        card: "Gift message",
        verify: "Verify this receipt",
        fiscal: "Non-fiscal document. It does not replace an official invoice.",
        thanks: "Thank you for choosing Yahi@rte.",
        address: "Havana, Cuba",
        page: "Page"
      };

  let page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - MARGIN;

  const drawFooter = (current: PDFPage, pageNumber: number, totalPages: number) => {
    current.drawLine({ start: { x: MARGIN, y: 54 }, end: { x: PAGE_WIDTH - MARGIN, y: 54 }, thickness: 0.6, color: colors.line });
    current.drawText(clean(`${copy.fiscal} · ${copy.address} · WhatsApp +${process.env.NEXT_PUBLIC_WHATSAPP ?? "5353221563"}`), { x: MARGIN, y: 40, size: 6.8, font: regular, color: colors.muted });
    current.drawText(`${copy.page} ${pageNumber} / ${totalPages}`, { x: PAGE_WIDTH - MARGIN - 48, y: 40, size: 6.8, font: regular, color: colors.muted });
  };

  const newPage = () => {
    page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    y = PAGE_HEIGHT - MARGIN;
    page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 8, width: PAGE_WIDTH, height: 8, color: colors.primary });
    page.drawText(clean(`${copy.title} · ${order.code}`), { x: MARGIN, y: y - 12, size: 9, font: bold, color: colors.primaryDark });
    y -= 34;
  };

  // Header
  page.drawRectangle({ x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT, color: colors.white });
  page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 10, width: PAGE_WIDTH, height: 10, color: colors.primary });
  if (logo) page.drawImage(logo, { x: MARGIN, y: y - 66, width: 62, height: 64 });
  page.drawText("Yahi@rte", { x: MARGIN + 76, y: y - 22, size: 21, font: bold, color: colors.ink });
  page.drawText(clean(copy.subtitle), { x: MARGIN + 76, y: y - 38, size: 8, font: regular, color: colors.primaryDark });
  page.drawText(clean(`${copy.title}`), { x: PAGE_WIDTH - MARGIN - 180, y: y - 20, size: 11, font: bold, color: colors.ink, maxWidth: 180 });
  page.drawText(clean(`${copy.code} ${order.code}`), { x: PAGE_WIDTH - MARGIN - 180, y: y - 36, size: 9, font: regular, color: colors.muted });
  page.drawText(clean(dateText(order.createdAt, locale)), { x: PAGE_WIDTH - MARGIN - 180, y: y - 50, size: 8, font: regular, color: colors.muted });
  y -= 84;
  page.drawLine({ start: { x: MARGIN, y }, end: { x: PAGE_WIDTH - MARGIN, y }, thickness: 0.8, color: colors.line });
  y -= 26;

  // Status strip
  const paid = order.paymentStatus === "PAID";
  page.drawRectangle({ x: MARGIN, y: y - 8, width: CONTENT_WIDTH, height: 30, color: paid ? rgb(0.93, 0.97, 0.94) : colors.blush });
  page.drawText(clean(`${copy.status}: ${statusLabel(order.status, locale)}`), { x: MARGIN + 10, y: y + 2, size: 8, font: bold, color: paid ? colors.success : colors.primaryDark });
  page.drawText(clean(`${copy.payment}: ${statusLabel(order.paymentStatus, locale)}`), { x: PAGE_WIDTH - MARGIN - 150, y: y + 2, size: 8, font: bold, color: paid ? colors.success : colors.warning });
  y -= 46;

  // Customer / recipient
  const colWidth = (CONTENT_WIDTH - 18) / 2;
  page.drawText(clean(copy.customer.toUpperCase()), { x: MARGIN, y, size: 7, font: bold, color: colors.primaryDark });
  page.drawText(clean(copy.recipient.toUpperCase()), { x: MARGIN + colWidth + 18, y, size: 7, font: bold, color: colors.primaryDark });
  y -= 15;
  page.drawText(fit(bold, order.customer?.name ?? order.buyerName, 10, colWidth), { x: MARGIN, y, size: 10, font: bold, color: colors.ink });
  page.drawText(fit(bold, order.recipientName ?? "—", 10, colWidth), { x: MARGIN + colWidth + 18, y, size: 10, font: bold, color: colors.ink });
  y -= 15;
  page.drawText(fit(regular, order.buyerPhone, 8.5, colWidth), { x: MARGIN, y, size: 8.5, font: regular, color: colors.muted });
  page.drawText(fit(regular, order.recipientPhone ?? "—", 8.5, colWidth), { x: MARGIN + colWidth + 18, y, size: 8.5, font: regular, color: colors.muted });
  y -= 13;
  page.drawText(fit(regular, order.buyerEmail ?? "—", 8, colWidth), { x: MARGIN, y, size: 8, font: regular, color: colors.muted });
  y -= 24;

  // Delivery
  page.drawText(clean(copy.delivery.toUpperCase()), { x: MARGIN, y, size: 7, font: bold, color: colors.primaryDark });
  y -= 15;
  const deliveryLine = [order.address, order.municipality?.name, order.province?.name].filter(Boolean).join(" · ") || "—";
  y = drawWrapped(page, regular, deliveryLine, MARGIN, y, 8.5, CONTENT_WIDTH - 170, colors.ink, 2);
  page.drawText(fit(regular, `${dateText(order.deliveryDate, locale)}${order.slot?.name ? ` · ${order.slot.name}` : ""}`, 8, 160), { x: PAGE_WIDTH - MARGIN - 160, y: y + 12, size: 8, font: regular, color: colors.muted });
  y -= 18;

  // Items table
  page.drawText(clean(copy.items.toUpperCase()), { x: MARGIN, y, size: 7, font: bold, color: colors.primaryDark });
  y -= 12;
  const cols = [MARGIN, MARGIN + CONTENT_WIDTH - 190, MARGIN + CONTENT_WIDTH - 130, MARGIN + CONTENT_WIDTH - 65];
  page.drawRectangle({ x: MARGIN, y: y - 6, width: CONTENT_WIDTH, height: 22, color: colors.ink });
  page.drawText(clean(copy.description), { x: cols[0] + 7, y: y + 1, size: 7.5, font: bold, color: colors.white });
  page.drawText(clean(copy.qty), { x: cols[1], y: y + 1, size: 7.5, font: bold, color: colors.white });
  page.drawText(clean(copy.unit), { x: cols[2], y: y + 1, size: 7.5, font: bold, color: colors.white });
  page.drawText(clean(copy.total), { x: cols[3], y: y + 1, size: 7.5, font: bold, color: colors.white });
  y -= 24;

  order.items.forEach((item, index) => {
    if (y < 190) newPage();
    if (index % 2 === 0) page.drawRectangle({ x: MARGIN, y: y - 7, width: CONTENT_WIDTH, height: 24, color: colors.cream });
    page.drawText(fit(regular, item.name, 8.3, CONTENT_WIDTH - 205), { x: cols[0] + 7, y: y, size: 8.3, font: regular, color: colors.ink });
    page.drawText(String(item.quantity), { x: cols[1], y, size: 8.3, font: regular, color: colors.ink });
    page.drawText(money(item.unitPriceUsd), { x: cols[2], y, size: 8.3, font: regular, color: colors.ink });
    page.drawText(money(Number(item.unitPriceUsd) * item.quantity), { x: cols[3], y, size: 8.3, font: bold, color: colors.ink });
    y -= 24;
    if (item.cardMessage) {
      page.drawText(fit(regular, `${copy.card}: “${item.cardMessage}”`, 7.2, CONTENT_WIDTH - 20), { x: cols[0] + 7, y: y + 10, size: 7.2, font: regular, color: colors.primaryDark });
      y -= 16;
    }
  });

  if (order.items.length === 0) {
    page.drawText("—", { x: MARGIN + 7, y, size: 9, font: regular, color: colors.muted });
    y -= 20;
  }

  y -= 12;
  // Totals
  const totalsX = PAGE_WIDTH - MARGIN - 210;
  const totalLine = (label: string, value: string, strong = false) => {
    page.drawText(clean(label), { x: totalsX, y, size: strong ? 9 : 8, font: strong ? bold : regular, color: strong ? colors.ink : colors.muted });
    page.drawText(clean(value), { x: PAGE_WIDTH - MARGIN - 70, y, size: strong ? 9 : 8, font: strong ? bold : regular, color: strong ? colors.ink : colors.muted });
    y -= strong ? 18 : 14;
  };
  totalLine(copy.subtotal, money(order.subtotalUsd));
  if (Number(order.discountUsd) > 0) totalLine(copy.discount, `-${money(order.discountUsd)}`);
  if (Number(order.shippingUsd) > 0) totalLine(copy.shipping, money(order.shippingUsd));
  if (Number(order.taxUsd) > 0) totalLine(copy.tax, money(order.taxUsd));
  page.drawLine({ start: { x: totalsX, y: y + 7 }, end: { x: PAGE_WIDTH - MARGIN, y: y + 7 }, thickness: 0.6, color: colors.line });
  totalLine(copy.grandTotal, money(order.totalUsd), true);

  // Payment and notes
  y -= 8;
  if (order.payments.length > 0) {
    page.drawText(clean(copy.payment.toUpperCase()), { x: MARGIN, y, size: 7, font: bold, color: colors.primaryDark });
    y -= 14;
    order.payments.slice(0, 4).forEach((payment) => {
      page.drawText(fit(regular, `${es ? payment.method.nameEs : payment.method.nameEn} · ${statusLabel(payment.status, locale)} · ${money(payment.amountUsd)}${payment.reference ? ` · ${payment.reference}` : ""}`, 8, CONTENT_WIDTH - 20), { x: MARGIN, y, size: 8, font: regular, color: colors.ink });
      y -= 13;
    });
    y -= 8;
  }

  if (order.notesCustomer) {
    page.drawText(clean(copy.notes.toUpperCase()), { x: MARGIN, y, size: 7, font: bold, color: colors.primaryDark });
    y -= 13;
    y = drawWrapped(page, regular, order.notesCustomer, MARGIN, y, 8, CONTENT_WIDTH - 120, colors.muted, 3);
    y -= 8;
  }

  // QR and footer
  if (qr) {
    page.drawImage(qr, { x: PAGE_WIDTH - MARGIN - 76, y: 72, width: 72, height: 72 });
    page.drawText(clean(copy.verify), { x: PAGE_WIDTH - MARGIN - 76, y: 62, size: 6.5, font: regular, color: colors.muted });
  }
  page.drawText(clean(copy.thanks), { x: MARGIN, y: 92, size: 8, font: bold, color: colors.ink });
  page.drawText(clean(`${copy.address} · WhatsApp +${process.env.NEXT_PUBLIC_WHATSAPP ?? "5353221563"}`), { x: MARGIN, y: 78, size: 7.5, font: regular, color: colors.muted });
  page.drawText(clean(`${process.env.NEXT_PUBLIC_SITE_URL ?? "https://yahi-arte.vercel.app"}`), { x: MARGIN, y: 66, size: 7.5, font: regular, color: colors.primaryDark });

  const pages = doc.getPages();
  pages.forEach((current, index) => drawFooter(current, index + 1, pages.length));

  doc.setTitle(`${copy.title} ${order.code}`);
  doc.setAuthor("Yahi@rte");
  doc.setSubject(copy.subtitle);

  return Buffer.from(await doc.save());
}
