import type { Metadata } from "next";
import { itemImage, itemImageInclude } from "@/lib/item-image";
import { redirect } from "next/navigation";
import { getStoreProducts } from "@/lib/store";
import { isLocale, pick, ui, tr, type Locale } from "@/lib/i18n";
import { buildMetadata } from "@/lib/seo";
import { getCustomer } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { AccountView } from "@/components/account-view";
import { AccountBar } from "@/components/account-bar";
import { ticketPath } from "@/lib/ticket-token";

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

  const items = (await getStoreProducts()).map((p) => ({ slug: p.slug, name: pick(p.name, locale), price: p.price, icon: p.icon, tone: p.tone, imageUrl: p.imageUrl }));
  const email = customer.account.email;
  const customerId = customer.account.customerId;
  const [orders, addresses] = await Promise.all([
    prisma.order.findMany({
      where: {
        OR: [
          ...(customerId ? [{ customerId }] : []),
          { buyerEmail: { equals: email } }
        ]
      },
      include: { items: { include: itemImageInclude }, proofs: { orderBy: { createdAt: "desc" } } },
      orderBy: { createdAt: "desc" },
      take: 20
    }),
    customerId
      ? prisma.customerAddress.findMany({ where: { customerId }, orderBy: [{ isDefault: "desc" }, { label: "asc" }] })
      : Promise.resolve([])
  ]);
  const reviewed = new Set(
    customerId
      ? (await prisma.testimonial.findMany({ where: { customerId, event: { in: orders.map((order) => order.code) } }, select: { event: true } }).catch(() => [])).map((row) => row.event)
      : []
  );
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
          profile={{ name: customer.account.name, phone: customer.account.phone, email }}
          orders={orders.map((order) => ({
            id: order.id,
            code: order.code,
            date: order.createdAt.toISOString(),
            status: order.status,
            paymentStatus: order.paymentStatus,
            total: Number(order.totalUsd),
            items: order.items.map((item) => ({ name: item.name, qty: item.quantity, image: itemImage(item) })),
            ticketPath: ticketPath(order.id, locale),
            review: order.status === "DELIVERED" ? (reviewed.has(order.code) ? "done" : "open") : null,
            proofs: order.proofs.map((proof) => ({ id: proof.id, fileUrl: proof.fileUrl, status: proof.status, createdAt: proof.createdAt.toISOString() }))
          }))}
          addresses={addresses.map((address) => ({ id: address.id, label: address.label, address: address.address, reference: address.reference, isDefault: address.isDefault }))}
          security={{ hasPassword: Boolean(customer.account.passwordHash), email }}
        />
      </Container>
    </>
  );
}
