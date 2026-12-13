import type { Metadata } from "next";
import { getDepositOption } from "@/lib/store-options";
import { isLocale, tr, ui, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { getSiteSection, isPageEnabled } from "@/lib/content-store";
import { PageIntro } from "@/components/page-intro";
import { EventForm } from "@/components/event-form";
import { getEventBlockedDays } from "@/lib/agenda-public";
import Link from "next/link";
import { pageImage } from "@/lib/page-images";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Solicita tu evento" : "Plan your event",
    description: loc === "es" ? "Cuéntanos tu boda, quinceañero o celebración. Consultamos disponibilidad y te enviamos una propuesta con presupuesto." : "Tell us about your wedding, quinceañera or celebration. We check availability and send you a proposal and quote.",
    locale: loc,
    path: `/${loc}/solicitar-evento`
  });
}

export default async function EventPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  if (!(await isPageEnabled("event"))) notFound();
  const [hero, blocked, deposit] = await Promise.all([getSiteSection("event", "hero"), getEventBlockedDays(), getDepositOption()]);
  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={hero?.eyebrow[locale] || tr(ui.nav.event, locale)}
        title={hero?.title[locale] || tr(ui.event.title, locale)}
        text={hero?.text[locale] || tr(ui.event.subtitle, locale)}
        breadcrumb={[{ label: tr(ui.nav.event, locale) }]}
        visual={{ icons: ["flower", "sparkles"], tones: ["rose", "champagne"], badge: String(hero?.settings.badgeEs ?? (locale === "es" ? "Propuesta a medida" : "Tailored proposal")), stat: "24 h", statLabel: locale === "es" ? "para responderte" : "to reply" }}
        imageUrl={pageImage("services")}
        imageAlt={locale === "es" ? "Montaje de decoración para un evento" : "Event decoration setup"}
      />
      <Container className="py-10">
        <EventForm locale={locale} blocked={blocked} deposit={deposit.enabled ? deposit.percent : 0} />
        <p className="mx-auto mt-6 max-w-2xl text-center text-sm text-muted dark:text-ivory/60">
          {locale === "es" ? "¿Prefieres hablarlo en persona? " : "Prefer to talk in person? "}
          <Link href={`/${locale}/reservar-cita`} className="font-semibold text-mauve-deep underline-offset-4 hover:underline dark:text-champagne">
            {locale === "es" ? "Reserva una cita o aparta tu fecha" : "Book an appointment or hold your date"}
          </Link>
        </p>
      </Container>
    </>
  );
}
