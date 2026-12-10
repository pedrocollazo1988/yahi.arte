import type { Metadata } from "next";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { AppointmentBooking } from "@/components/appointment-booking";
import { getBookingTypes } from "@/lib/agenda-public";
import { todayCuba } from "@/lib/validation";
import { pageImage } from "@/lib/page-images";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Reserva una cita" : "Book an appointment",
    description: loc === "es" ? "Elige el día y la hora para tu consulta de decoración, visita al local o reserva de día para tu evento en Artemisa." : "Choose the day and time for your decor consultation, store visit or event day in Artemisa.",
    locale: loc,
    path: `/${loc}/reservar-cita`
  });
}

export default async function BookingPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ tipo?: string }> }) {
  const { locale: raw } = await params;
  const { tipo } = await searchParams;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const es = locale === "es";
  const types = await getBookingTypes(locale);
  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={es ? "Agenda" : "Booking"}
        title={es ? "Reserva tu cita" : "Book your appointment"}
        text={es ? "Mira los días libres, elige el que te venga bien y recibe la confirmación en tu correo y en tu calendario." : "See the free days, pick one and get the confirmation by email and in your calendar."}
        breadcrumb={[{ label: es ? "Reservar cita" : "Book" }]}
        visual={{ icons: ["sparkles", "flower"], tones: ["rose", "champagne"], badge: es ? "Confirmación al momento" : "Instant confirmation", stat: "24 h", statLabel: es ? "aviso antes de tu cita" : "reminder before" }}
        imageUrl={pageImage("services")}
        imageAlt={es ? "Mesa decorada para una celebración" : "Decorated table for a celebration"}
      />
      <Container className="py-10">
        {types.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">{es ? "La agenda en línea abrirá muy pronto. Mientras tanto, escríbenos por WhatsApp." : "Online booking opens soon. Meanwhile, message us on WhatsApp."}</p>
        ) : (
          <AppointmentBooking locale={locale} types={types} today={todayCuba()} initialTypeId={types.find((type) => type.id === tipo || type.name === tipo)?.id} />
        )}
      </Container>
    </>
  );
}
