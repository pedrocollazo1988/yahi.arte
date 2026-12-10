import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarDays, MapPin } from "lucide-react";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { AppointmentManage } from "@/components/appointment-manage";
import { canCustomerChange, getAgendaSettings, whenText } from "@/lib/agenda";
import { statusLabel } from "@/lib/status-labels";
import { getBusiness } from "@/lib/business";
import { todayCuba } from "@/lib/validation";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: loc === "es" ? "Tu cita" : "Your booking", description: "Yahi@rte", locale: loc, path: `/${loc}/cita`, noindex: true });
}

export default async function ManageAppointmentPage({ params }: { params: Promise<{ locale: string; token: string }> }) {
  const { locale: raw, token } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const es = locale === "es";
  if (!token || token.length < 20) notFound();
  const appointment = await prisma.appointment.findUnique({ where: { token }, include: { type: true, kit: true } });
  if (!appointment) notFound();
  const [settings, business] = await Promise.all([getAgendaSettings(), getBusiness()]);
  const editable = canCustomerChange(appointment, settings);
  const what = appointment.kit ? appointment.kit.nameEs : es || !appointment.type.nameEn ? appointment.type.nameEs : appointment.type.nameEn;

  return (
    <>
      <PageIntro compact locale={locale} eyebrow={es ? "Tu cita" : "Your booking"} title={`${what}`} text={`${es ? "Código" : "Code"} ${appointment.code}`} breadcrumb={[{ label: es ? "Tu cita" : "Your booking" }]} />
      <Container className="max-w-2xl py-8">
        <div className="rounded-card border border-line bg-paper p-6 shadow-card dark:border-ivory/10 dark:bg-night-raised">
          <span className="rounded-full bg-copper/10 px-3 py-1 text-xs font-semibold text-mauve-deep dark:text-champagne">{statusLabel(appointment.status, locale)}</span>
          <p className="mt-4 flex items-start gap-2 text-sm text-ink dark:text-ivory"><CalendarDays className="mt-0.5 h-4 w-4 text-primary" />{whenText(appointment, locale)}</p>
          <p className="mt-2 flex items-start gap-2 text-sm text-ink/80 dark:text-ivory/70"><MapPin className="mt-0.5 h-4 w-4 text-primary" />{settings.address || business.address}</p>
          {appointment.kit && Number(appointment.kit.depositUsd) > 0 && (
            <p className="mt-3 text-xs text-muted">{es ? "Depósito de garantía" : "Security deposit"}: {formatPrice(Number(appointment.kit.depositUsd))} · {es ? "se devuelve al entregar el kit en buen estado." : "refunded when returned in good condition."}</p>
          )}
          {editable ? (
            <AppointmentManage locale={locale} token={token} typeId={appointment.typeId} kitId={appointment.kitId} allDay={appointment.allDay} today={todayCuba()} />
          ) : (
            ["PENDING", "CONFIRMED", "RESCHEDULED"].includes(appointment.status) && <p className="mt-6 text-xs text-muted">{es ? `Para cambios con menos de ${settings.cancelHours} horas de antelación, escríbenos por WhatsApp.` : `For changes with less than ${settings.cancelHours} hours' notice, message us on WhatsApp.`}</p>
          )}
        </div>
      </Container>
    </>
  );
}
