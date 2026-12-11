import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { isLocale, type Locale } from "@/lib/i18n";
import { dedicationFrom, orderIdFromCardSlug } from "@/lib/gift-message";
import { ButtonLink, Container } from "@/components/ui";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Una tarjeta para ti", robots: { index: false, follow: false } };

// Tarjeta digital del regalo: la abre quien lo recibe con el código QR impreso en la tarjeta.
export default async function GiftMessagePage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale: raw, id } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const orderId = orderIdFromCardSlug(id);
  if (!orderId) notFound();
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { buyerName: true, recipientName: true, anonymous: true, notesCustomer: true, status: true } }).catch(() => null);
  const message = dedicationFrom(order?.notesCustomer);
  if (!order || !message || order.status === "CANCELLED") notFound();
  const es = locale === "es";
  const from = order.anonymous ? (es ? "Alguien que te quiere" : "Someone who cares") : order.buyerName.split(" ")[0];

  return (
    <Container className="py-16">
      <div className="mx-auto max-w-xl rounded-card border border-line bg-paper p-8 text-center shadow-card sm:p-12 dark:border-ivory/10 dark:bg-night-raised">
        <p className="font-script text-4xl text-primary dark:text-champagne">{order.recipientName ? `${es ? "Para" : "For"} ${order.recipientName.split(" ")[0]}` : (es ? "Para ti" : "For you")}</p>
        <p className="mt-6 whitespace-pre-line font-serif text-2xl leading-relaxed text-ink dark:text-ivory">{message}</p>
        <p className="mt-8 text-sm text-muted">{es ? "Con cariño," : "With love,"} <strong className="text-ink dark:text-ivory">{from}</strong></p>
        <div className="mt-10 border-t border-line pt-6 dark:border-ivory/10">
          <p className="text-sm text-muted">{es ? "Este regalo lo preparó Yahi@rte Decoración & Eventos, en Artemisa." : "This gift was prepared by Yahi@rte Decoración & Eventos, Artemisa."}</p>
          <ButtonLink href={`/${locale}`} variant="outline" className="mt-4 min-h-11 px-5 py-2 text-sm">{es ? "Conocer la tienda" : "Visit the shop"}</ButtonLink>
        </div>
      </div>
    </Container>
  );
}
