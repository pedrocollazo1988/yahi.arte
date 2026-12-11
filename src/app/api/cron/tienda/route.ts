import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { agendaCron } from "@/lib/agenda";
import { specialDateReminders } from "@/lib/special-dates";
import { purgeCustomerCodes } from "@/lib/customer-auth";
import { brandEmail } from "@/lib/email-template";
import { sendEmail } from "@/lib/email";
import { formatPrice } from "@/lib/utils";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const REMIND_BEFORE_MS = 6 * 60 * 60 * 1000;

// Tareas de la tienda (ejecutar cada hora desde el cron de Hostinger):
// 1) borra los carritos de invitado que pasaron sus 24 horas,
// 2) manda un único recordatorio de carrito abandonado unas 6 horas antes de que caduque,
// 3) recordatorios de citas y reintentos con Google Calendar,
// 4) recordatorio de fechas especiales de los clientes (7 días antes).
function authorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production";
  const url = new URL(request.url);
  return request.headers.get("authorization") === `Bearer ${secret}` || url.searchParams.get("key") === secret;
}

type Stored = { locale?: "es" | "en"; lines?: { name: string; qty: number; total: number }[] };

export async function GET(request: Request) {
  if (!authorized(request)) return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  const now = new Date();
  const result: Record<string, unknown> = {};
  try {
    const purged = await prisma.guestCart.deleteMany({ where: { expiresAt: { lte: now } } });
    result.purged = purged.count;
    result.codesPurged = await purgeCustomerCodes();

    const due = await prisma.guestCart.findMany({
      where: { consent: true, email: { not: null }, reminderSentAt: null, expiresAt: { gt: now, lte: new Date(now.getTime() + REMIND_BEFORE_MS) } },
      take: 50
    });
    let reminded = 0;
    for (const cart of due) {
      const stored = (cart.items ?? {}) as Stored;
      const locale = stored.locale === "en" ? "en" : "es";
      const lines = (stored.lines ?? []).map((line) => `${line.qty}× ${line.name} — ${formatPrice(line.total)}`).join("\n");
      const hours = Math.max(1, Math.round((cart.expiresAt.getTime() - now.getTime()) / 3_600_000));
      const content = brandEmail({
        locale,
        title: locale === "es" ? "Tu carrito te espera" : "Your cart is waiting",
        intro: locale === "es"
          ? `Hola${cart.name ? ` ${cart.name}` : ""}, dejaste productos en tu carrito de Yahi@rte. Lo guardamos unas ${hours} horas más; después se vacía solo.`
          : `Hi${cart.name ? ` ${cart.name}` : ""}, you left items in your Yahi@rte cart. We'll keep it for about ${hours} more hours, then it empties automatically.`,
        action: { label: locale === "es" ? "Terminar mi compra" : "Finish my order", href: `${site.url}/${locale}/carrito` },
        note: `${lines}\n\n${locale === "es" ? "Subtotal" : "Subtotal"}: ${formatPrice(Number(cart.totalUsd))}\n${locale === "es" ? "Ábrelo en el mismo teléfono o computadora donde lo armaste." : "Open it on the same phone or computer where you built it."}`
      });
      const sent = await sendEmail({ to: cart.email!, subject: locale === "es" ? "Tu carrito de Yahi@rte te espera" : "Your Yahi@rte cart is waiting", html: content.html, text: content.text }).catch(() => ({ ok: false as const }));
      await prisma.guestCart.update({ where: { id: cart.id }, data: { reminderSentAt: new Date() } });
      if (sent.ok) reminded += 1;
    }
    result.reminded = reminded;

    result.agenda = await agendaCron();
    result.specialDates = await specialDateReminders();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[cron/tienda]", error);
    return NextResponse.json({ ok: false, error: "failed", ...result }, { status: 500 });
  }
}
