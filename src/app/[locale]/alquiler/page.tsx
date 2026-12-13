import type { Metadata } from "next";
import { PackageOpen, ShieldCheck, Store } from "lucide-react";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { AppointmentBooking } from "@/components/appointment-booking";
import { getRentalKits, toBookingKit } from "@/lib/agenda-public";
import { todayCuba } from "@/lib/validation";
import { formatPrice } from "@/lib/utils";
import { pageImage } from "@/lib/page-images";
import { getDepositOption } from "@/lib/store-options";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Alquiler de decoración · Decora tú mismo" : "Decor rental · Decorate yourself",
    description: loc === "es" ? "Alquila kits de decoración para tu fiesta en Artemisa: recoges en el local, decoras tú y lo devuelves. Con depósito de garantía." : "Rent decor kits for your party in Artemisa: pick up, decorate and return. Refundable deposit.",
    locale: loc,
    path: `/${loc}/alquiler`
  });
}

export default async function RentalPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ kit?: string }> }) {
  const { locale: raw } = await params;
  const { kit: selectedSlug } = await searchParams;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const es = locale === "es";
  const { kits } = await getRentalKits(locale);
  const deposit = await getDepositOption();
  const selected = kits.find((kit) => kit.slug === selectedSlug);

  return (
    <>
      <PageIntro
        locale={locale}
        eyebrow={es ? "Decora tú mismo" : "Decorate yourself"}
        title={es ? "Alquiler de decoración" : "Decor rental"}
        text={es ? "Para fiestas pequeñas: recoges el kit en nuestro local de Artemisa, decoras a tu gusto y lo devuelves. Dejas un depósito que te devolvemos al entregarlo en buen estado." : "For small parties: pick up the kit at our Artemisa store, decorate and bring it back. A refundable deposit applies."}
        breadcrumb={[{ label: es ? "Alquiler" : "Rental" }]}
        visual={{ icons: ["sparkles", "gift"], tones: ["rose", "champagne"], badge: es ? "Recoge y decora" : "Pick up & decorate", stat: String(kits.length || "—"), statLabel: es ? "kits disponibles" : "kits available" }}
        imageUrl={pageImage("portfolio")}
        imageAlt={es ? "Decoración de fiesta con globos" : "Party decoration"}
      />
      <Container className="py-10">
        <ul className="mb-10 grid gap-3 text-sm sm:grid-cols-3">
          <li className="flex gap-3 rounded-card border border-line p-4 dark:border-ivory/10"><PackageOpen className="h-5 w-5 shrink-0 text-primary" />{es ? "Reservas el día y recoges el kit en el local." : "Book the day and pick up at the store."}</li>
          <li className="flex gap-3 rounded-card border border-line p-4 dark:border-ivory/10"><Store className="h-5 w-5 shrink-0 text-primary" />{es ? "Lo devuelves al día siguiente del alquiler." : "Return it the day after the rental."}</li>
          <li className="flex gap-3 rounded-card border border-line p-4 dark:border-ivory/10"><ShieldCheck className="h-5 w-5 shrink-0 text-primary" />{es ? "El depósito se devuelve al entregarlo en buen estado." : "Deposit refunded when returned in good condition."}</li>
        </ul>
        {kits.length === 0 ? (
          <p className="py-10 text-center text-sm text-muted">{es ? "Estamos preparando los kits de alquiler. Escríbenos por WhatsApp si quieres reservar uno." : "Rental kits are coming soon. Message us on WhatsApp to book one."}</p>
        ) : selected ? (
          <>
            <a href={`/${locale}/alquiler`} className="mb-4 inline-block text-xs text-primary underline">{es ? "← Ver todos los kits" : "← All kits"}</a>
            <h2 className="mb-6 font-serif text-3xl text-ink dark:text-ivory">{selected.name}</h2>
            <AppointmentBooking locale={locale} types={[]} kit={toBookingKit(selected)} today={todayCuba()} deposit={deposit.enabled ? deposit.percent : 0} />
          </>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {kits.map((kit) => (
              <article key={kit.id} className="flex flex-col overflow-hidden rounded-card border border-line bg-paper shadow-card dark:border-ivory/10 dark:bg-night-raised">
                {kit.imageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={kit.imageUrl} alt={kit.name} className="aspect-[4/3] w-full object-cover" loading="lazy" />
                )}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-serif text-xl text-ink dark:text-ivory">{kit.name}</h3>
                  <p className="mt-1 text-sm text-muted dark:text-ivory/60">{kit.description}</p>
                  {kit.includes && <p className="mt-2 whitespace-pre-line text-xs text-ink/70 dark:text-ivory/60">{kit.includes}</p>}
                  <p className="mt-4 font-serif text-2xl text-primary dark:text-champagne">{formatPrice(kit.priceUsd)} <span className="text-xs font-sans text-muted">/ {es ? "día" : "day"}</span></p>
                  {kit.depositUsd > 0 && <p className="text-xs text-muted">+ {formatPrice(kit.depositUsd)} {es ? "de depósito (se devuelve)" : "refundable deposit"}</p>}
                  <a href={`/${locale}/alquiler?kit=${kit.slug}`} className="btn btn-primary mt-4">{es ? "Ver días libres" : "See free days"}</a>
                </div>
              </article>
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
