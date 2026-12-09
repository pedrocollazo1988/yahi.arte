import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminPageHeader } from "@/components/admin/ui";
import TablaProductos, { type FilaProducto } from "./tabla-productos";

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("catalog.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";

  const products = await prisma.product.findMany({
    where: { deletedAt: null },
    select: {
      id: true, nameEs: true, nameEn: true, slug: true, sku: true, isDemo: true, priceUsd: true, compareAtUsd: true, stock: true, status: true, createdAt: true,
      category: { select: { nameEs: true, nameEn: true } },
      images: { take: 1, orderBy: { position: "asc" }, select: { url: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 5000
  });

  const rows: FilaProducto[] = products.map((p) => ({
    id: p.id,
    name: (locale === "es" ? p.nameEs : p.nameEn) || p.nameEs,
    slug: p.slug,
    sku: p.sku,
    isDemo: p.isDemo,
    image: p.images[0]?.url ?? null,
    category: p.category ? ((locale === "es" ? p.category.nameEs : p.category.nameEn) || p.category.nameEs) : "",
    price: Number(p.priceUsd),
    compareAt: p.compareAtUsd ? Number(p.compareAtUsd) : null,
    stock: p.stock,
    status: p.status,
    createdAt: p.createdAt.toISOString()
  }));

  return (
    <div>
      <AdminPageHeader
        eyebrow={adminT(locale, "group.catalog")}
        title={adminT(locale, "products.title")}
        text={adminT(locale, "products.subtitle")}
        actions={<Link href="/admin/productos/nuevo" className="inline-flex h-9 items-center gap-2 rounded-full bg-copper-solid px-4 text-xs font-semibold text-white"><Plus className="h-3.5 w-3.5" /> {adminT(locale, "common.create")}</Link>}
      />
      <TablaProductos rows={rows} locale={locale} initialQuery={q} />
    </div>
  );
}
