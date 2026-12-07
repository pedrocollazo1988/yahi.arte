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
  title: "Baja de la lista · Yahi@rte",
  robots: { index: false, follow: false }
};

export default async function NewsletterUnsubscribePage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ token?: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : "es";
  const { token } = await searchParams;
  const payload = readNewsletterToken(token);
  let state: "ok" | "error" | "invalid" = "invalid";

  if (payload?.purpose === "unsubscribe") {
    try {
      const result = await prisma.subscriber.updateMany({
        where: { email: payload.email },
        data: { status: "unsubscribed", unsubscribedAt: new Date(), confirmedAt: null }
      });
      state = result.count > 0 ? "ok" : "invalid";
    } catch {
      state = "error";
    }
  }

  const copy = locale === "es"
    ? {
        eyebrow: "Lista de correo",
        title: state === "ok" ? "Te dimos de baja" : state === "error" ? "Casi lo tenemos" : "No pudimos procesar la baja",
        text: state === "ok"
          ? "No recibirás más correos de nuestra lista. Si cambias de opinión, puedes suscribirte otra vez desde la tienda."
          : state === "error"
            ? "El enlace es válido, pero no pudimos guardar la baja. Inténtalo de nuevo en unos minutos."
            : "El enlace venció o no es válido. Escríbenos si necesitas ayuda.",
        action: "Volver a la tienda"
      }
    : {
        eyebrow: "Mailing list",
        title: state === "ok" ? "You're unsubscribed" : state === "error" ? "Almost there" : "We couldn't process the unsubscribe",
        text: state === "ok"
          ? "You won't receive more emails from our list. If you change your mind, you can subscribe again from the store."
          : state === "error"
            ? "The link is valid, but we couldn't save the unsubscribe. Please try again in a few minutes."
            : "The link expired or isn't valid. Write to us if you need help.",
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
