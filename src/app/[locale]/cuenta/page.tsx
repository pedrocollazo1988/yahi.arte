import type { Metadata } from "next";
import { products } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
import { AccountView } from "@/components/account-view";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: tr(ui.account.title, loc), description: tr(ui.account.subtitle, loc), locale: loc, path: `/${loc}/cuenta`, noindex: true });
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const items = products.map((p) => ({ slug: p.slug, name: pick(p.name, locale), price: p.price, icon: p.icon, tone: p.tone }));
  return (
    <Container className="py-12">
      <SectionHeading align="left" eyebrow={tr(ui.nav.account, locale)} title={tr(ui.account.title, locale)} text={tr(ui.account.subtitle, locale)} />
      <AccountView products={items} locale={locale} />
    </Container>
  );
}
