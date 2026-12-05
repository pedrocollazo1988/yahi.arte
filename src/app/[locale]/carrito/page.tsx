import type { Metadata } from "next";
import { isLocale, tr, ui, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { CartView } from "@/components/cart-view";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: tr(ui.cart.title, loc), description: tr(ui.cart.title, loc), locale: loc, path: `/${loc}/carrito`, noindex: true });
}

export default async function CartPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  return (
    <>
      <PageIntro
        compact
        locale={locale}
        eyebrow={tr(ui.nav.cart, locale)}
        title={tr(ui.cart.title, locale)}
        text={locale === "es" ? "Revisa tus detalles y elige cómo quieres recibirlos." : "Review your details and choose how you want to receive them."}
        breadcrumb={[{ label: tr(ui.nav.cart, locale) }]}
      />
      <Container className="py-8">
        <CartView locale={locale} />
      </Container>
    </>
  );
}
