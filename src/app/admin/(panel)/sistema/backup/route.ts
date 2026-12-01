import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const auth = await requirePermission("system.view");
  const [settings, products, categories, combos, orders, customers, pages, posts, coupons, templates] = await Promise.all([
    prisma.setting.findMany(),
    prisma.product.findMany({ include: { images: true, variants: true } }),
    prisma.category.findMany(),
    prisma.combo.findMany({ include: { items: true } }),
    prisma.order.findMany({ include: { items: true }, take: 5000 }),
    prisma.customer.findMany({ take: 5000 }),
    prisma.page.findMany(),
    prisma.post.findMany(),
    prisma.coupon.findMany(),
    prisma.emailTemplate.findMany()
  ]);
  const payload = {
    generatedAt: new Date().toISOString(),
    generatedBy: auth.user.email,
    settings,
    products,
    categories,
    combos,
    orders,
    customers,
    pages,
    posts,
    coupons,
    templates
  };
  const body = JSON.stringify(payload, null, 2);
  const filename = `yahi-arte-backup-${new Date().toISOString().slice(0, 10)}.json`;
  await prisma.backup.create({ data: { filename, size: Buffer.byteLength(body), status: "completed" } });
  return new NextResponse(body, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store"
    }
  });
}
