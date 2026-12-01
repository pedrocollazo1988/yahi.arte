import type { Metadata } from "next";
import { isLocale, tr, ui, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
import { EventForm } from "@/components/event-form";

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
  return (
    <Container className="py-12">
      <SectionHeading eyebrow={tr(ui.nav.event, locale)} title={tr(ui.event.title, locale)} text={tr(ui.event.subtitle, locale)} />
      <EventForm locale={locale} />
    </Container>
  );
}
