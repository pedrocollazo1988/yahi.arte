import Link from "next/link";
import Image from "next/image";
import type { Prisma } from "@prisma/client";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { formatPrice } from "@/lib/utils";
import { AdminPageHeader, AdminTable, EmptyState, StatusBadge } from "@/components/admin/ui";
import { ListSearch, Pagination } from "@/components/admin/list-tools";

const PAGE_SIZE = 12;

export default async function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; stock?: string; page?: string }> }) {
  await requirePermission("catalog.view");
  const locale = await getAdminLocale();
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const status = ["ACTIVE", "DRAFT", "SOLD_OUT", "ARCHIVED"].includes(params.status ?? "") ? params.status : undefined;
  const stock = ["low", "out"].includes(params.stock ?? "") ? params.stock : undefined;
  const page = Math.max(1, Number(params.page) || 1);

  const where: Prisma.ProductWhereInput = {
    deletedAt: null,
    ...(status ? { status: status as never } : {}),
    ...(stock === "low" ? { stock: { lte: 8 } } : stock === "out" ? { stock: 0 } : {}),
    ...(q ? { OR: [{ nameEs: { contains: q, mode: "insensitive" } }, { nameEn: { contains: q, mode: "insensitive" } }, { sku: { contains: q, mode: "insensitive" } }] } : {})
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, include: { category: true, images: { take: 1, orderBy: { position: "asc" } } }, orderBy: [{ status: "asc" }, { createdAt: "desc" }], skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE }),
    prisma.product.count({ where })
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <AdminPageHeader
        eyebrow={adminT(locale, "group.catalog")}
        title={adminT(locale, "products.title")}
        text={adminT(locale, "products.subtitle")}
        actions={<Link href="/admin/productos/nuevo" className="inline-flex h-9 items-center gap-2 rounded-full bg-copper-solid px-4 text-xs font-semibold text-white"><Plus className="h-3.5 w-3.5" /> {adminT(locale, "common.create")}</Link>}
      />

      <ListSearch action="/admin/productos" q={q} placeholder={`${adminT(locale, "products.sku")}, ${adminT(locale, "products.title")}…`}>
        <select name="status" defaultValue={status ?? ""} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          <option value="">{adminT(locale, "common.status")}: {adminT(locale, "common.all")}</option>
          {["ACTIVE", "DRAFT", "SOLD_OUT", "ARCHIVED"].map((value) => <option key={value} value={value}>{value}</option>)}
        </select>
        <select name="stock" defaultValue={stock ?? ""} className="h-10 rounded-xl border border-ink/10 bg-ivory/70 px-3 text-xs dark:border-white/10 dark:bg-white/5">
          <option value="">{adminT(locale, "products.stock")}: {adminT(locale, "common.all")}</option>
          <option value="low">{adminT(locale, "dashboard.lowStock")}</option>
          <option value="out">{adminT(locale, "dashboard.outOfStock")}</option>
        </select>
      </ListSearch>

      {products.length === 0 ? <EmptyState title={adminT(locale, "common.noResults")} /> : (
        <>
          <AdminTable>
            <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
              <tr>
                <th className="px-4 py-3">Producto</th>
                <th className="px-4 py-3">{adminT(locale, "products.sku")}</th>
                <th className="px-4 py-3">{adminT(locale, "products.category")}</th>
                <th className="px-4 py-3">{adminT(locale, "products.price")}</th>
                <th className="px-4 py-3">{adminT(locale, "products.stock")}</th>
                <th className="px-4 py-3">{adminT(locale, "common.status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5 dark:divide-white/5">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                  <td className="px-4 py-3">
                    <Link href={`/admin/productos/${product.id}`} className="flex items-center gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-ivory dark:bg-white/10">
                        {product.images[0]?.url ? <Image src={product.images[0].url} alt="" width={40} height={40} unoptimized className="h-full w-full object-cover" /> : <span className="text-lg">🎁</span>}
                      </span>
                      <span>
                        <span className="block font-medium text-ink hover:text-copper dark:text-white">{locale === "es" ? product.nameEs : product.nameEn}</span>
                        <span className="block text-[11px] text-muted dark:text-white/50">{product.isDemo ? "demo · " : ""}{product.slug}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{product.sku}</td>
                  <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{product.category ? (locale === "es" ? product.category.nameEs : product.category.nameEn) : "—"}</td>
                  <td className="px-4 py-3 font-semibold">{formatPrice(Number(product.priceUsd))}</td>
                  <td className={`px-4 py-3 font-semibold ${product.stock === 0 ? "text-red-600" : product.stock <= 8 ? "text-amber-700 dark:text-amber-300" : ""}`}>{product.stock}</td>

                  <td className="px-4 py-3"><StatusBadge status={product.status} locale={locale} /></td>
                </tr>
              ))}
            </tbody>
          </AdminTable>
          <Pagination page={page} pages={pages} basePath="/admin/productos" params={{ q, status, stock }} />
        </>
      )}
    </div>
  );
}
