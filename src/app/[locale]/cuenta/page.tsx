import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { products } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { getCustomer } from "@/lib/customer-auth";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { AccountView } from "@/components/account-view";
import { AccountBar } from "@/components/account-bar";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: tr(ui.account.title, loc), description: tr(ui.account.subtitle, loc), locale: loc, path: `/${loc}/cuenta`, noindex: true });
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const customer = await getCustomer();
  if (!customer) redirect(`/${locale}/entrar?next=${encodeURIComponent(`/${locale}/cuenta`)}`);

  const items = products.map((p) => ({ slug: p.slug, name: pick(p.name, locale), price: p.price, icon: p.icon, tone: p.tone }));
  return (
    <>
      <PageIntro
        compact
        locale={locale}
        eyebrow={tr(ui.nav.account, locale)}
        title={tr(ui.account.title, locale)}
        text={tr(ui.account.subtitle, locale)}
        breadcrumb={[{ label: tr(ui.nav.account, locale) }]}
      />
      <Container className="py-8">
        <AccountBar locale={locale} email={customer.account.email} name={customer.account.name} avatarUrl={customer.account.avatarUrl} />
        <AccountView
          products={items}
          locale={locale}
          security={{ hasPassword: Boolean(customer.account.passwordHash), email: customer.account.email }}
        />
      </Container>
    </>
  );
}
