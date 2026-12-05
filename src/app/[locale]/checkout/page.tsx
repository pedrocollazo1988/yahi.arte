import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isLocale, tr, ui, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { CheckoutForm } from "@/components/checkout-form";
import { getCustomer } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: tr(ui.checkout.title, loc), description: tr(ui.checkout.title, loc), locale: loc, path: `/${loc}/checkout`, noindex: true });
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const customer = await getCustomer();
  if (!customer) redirect(`/${locale}/entrar?next=${encodeURIComponent(`/${locale}/checkout`)}`);
  return (
    <>
      <PageIntro
        compact
        locale={locale}
        eyebrow={tr(ui.nav.cart, locale)}
        title={tr(ui.checkout.title, locale)}
        text={locale === "es" ? "Completa tus datos y confirma la entrega." : "Complete your details and confirm delivery."}
        breadcrumb={[{ label: tr(ui.checkout.title, locale) }]}
      />
      <Container className="py-8">
        <CheckoutForm locale={locale} />
      </Container>
    </>
  );
}
