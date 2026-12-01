import type { Metadata } from "next";
import { products } from "@/data";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { Container, SectionHeading } from "@/components/ui";
import { AdminDashboard } from "@/components/admin-dashboard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({ title: tr(ui.admin.title, loc), description: tr(ui.admin.subtitle, loc), locale: loc, path: `/${loc}/admin`, noindex: true });
}

export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const rows = products.map((p) => ({ id: p.id, code: p.code, name: pick(p.name, locale), stock: p.stock, price: p.price, category: p.category }));
  return (
    <Container className="py-12">
      <SectionHeading align="left" eyebrow={tr(ui.nav.admin, locale)} title={tr(ui.admin.title, locale)} text={tr(ui.admin.subtitle, locale)} />
      <AdminDashboard products={rows} locale={locale} />
    </Container>
  );
}
