import type { Metadata } from "next";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { readNewsletterToken } from "@/lib/newsletter-token";
import { isLocale } from "@/lib/i18n";
import { Container } from "@/components/ui";
import { BrandEmblem } from "@/components/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmar suscripción · Yahi@rte",
  robots: { index: false, follow: false }
};

export default async function NewsletterConfirmPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "es";
  const { token } = await searchParams;
  const payload = readNewsletterToken(token);
  let state: "ok" | "already" | "error" | "invalid" = "invalid";

  if (payload?.purpose === "confirm") {
    let subscriber: { confirmedAt: Date | null } | null = null;
    try {
      subscriber = await prisma.subscriber.findUnique({ where: { email: payload.email }, select: { confirmedAt: true } });
    } catch {
      subscriber = null;
    }
    if (subscriber?.confirmedAt) {
      state = "already";
    } else {
      try {
        await prisma.subscriber.upsert({
          where: { email: payload.email },
          update: { status: "active", confirmedAt: new Date(), unsubscribedAt: null, locale: payload.locale },
          create: { email: payload.email, status: "active", confirmedAt: new Date(), locale: payload.locale, source: "confirmation", consentAt: new Date() }
        });
        state = "ok";
      } catch {
        state = "error";
      }
    }
  }

  const copy = locale === "es"
    ? {
        eyebrow: "Lista de correo",
        title: state === "ok" ? "Tu correo quedó confirmado" : state === "already" ? "Ya estabas en la lista" : state === "error" ? "Casi lo tenemos" : "No pudimos confirmar tu correo",
        text: state === "ok"
          ? "Gracias por confirmar. A partir de ahora recibirás ideas para regalar, combos de temporada y avisos de fechas especiales."
          : state === "already"
            ? "Tu suscripción ya estaba activa. No tienes que hacer nada más."
            : state === "error"
              ? "El enlace es válido, pero no pudimos guardar la confirmación. Inténtalo de nuevo en unos minutos."
              : "El enlace venció o no es válido. Puedes volver a suscribirte desde la tienda.",
        action: "Volver a la tienda"
      }
    : {
        eyebrow: "Mailing list",
        title: state === "ok" ? "Your email is confirmed" : state === "already" ? "You were already on the list" : state === "error" ? "Almost there" : "We couldn't confirm your email",
        text: state === "ok"
          ? "Thanks for confirming. From now on you'll receive gift ideas, seasonal sets and special-date reminders."
          : state === "already"
            ? "Your subscription was already active. You don't need to do anything else."
            : state === "error"
              ? "The link is valid, but we couldn't save the confirmation. Please try again in a few minutes."
              : "The link expired or isn't valid. You can subscribe again from the store.",
        action: "Back to the store"
      };

  const Icon = state === "invalid" || state === "error" ? AlertCircle : CheckCircle2;

  return (
    <main className="bg-cream py-16 dark:bg-night sm:py-24">
      <Container>
        <div className="mx-auto max-w-xl overflow-hidden rounded-card border border-line bg-paper shadow-card dark:border-ivory/10 dark:bg-night-raised">
          <div className="border-b border-line bg-blush/50 px-6 py-8 text-center dark:border-ivory/10 dark:bg-ivory/5 sm:px-10">
            <BrandEmblem className="mx-auto h-16 w-auto" />
            <p className="eyebrow-plain mt-4 text-mauve-deep dark:text-champagne">{copy.eyebrow}</p>
          </div>
          <div className="px-6 py-9 text-center sm:px-10 sm:py-11">
            <span className={`mx-auto grid h-12 w-12 place-items-center rounded-full ${state === "invalid" || state === "error" ? "bg-error/10 text-error dark:bg-error/20 dark:text-[#E29B9B]" : "bg-success/10 text-success dark:bg-success/20 dark:text-[#A9CBB8]"}`}>
              <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden />
            </span>
            <h1 className="mt-5 font-serif text-3xl leading-tight text-ink dark:text-ivory sm:text-4xl">{copy.title}</h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted dark:text-ivory/65 sm:text-base">{copy.text}</p>
            <Link href={`/${locale}`} className="btn btn-primary mt-7">
              {copy.action} <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </Container>
    </main>
  );
}
