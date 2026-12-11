import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCustomer } from "@/lib/customer-auth";

export const dynamic = "force-dynamic";

// Favoritos y fechas especiales de la cuenta: se guardan en la base para verlos en cualquier
// dispositivo y para enviar el recordatorio por correo una semana antes de cada fecha.

const savedSchema = z.object({
  wishlist: z.array(z.string().min(1).max(160)).max(200),
  dates: z.array(z.object({ label: z.string().trim().min(1).max(80), date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/) })).max(60)
});

const ymd = (date: Date) => date.toISOString().slice(0, 10);

async function customerId() {
  const auth = await getCustomer();
  if (!auth) return null;
  if (auth.account.customerId) return auth.account.customerId;
  // Cuenta sin ficha de cliente todavía: se crea una mínima para colgar de ella sus datos.
  const created = await prisma.customer.create({ data: { name: auth.account.name || auth.account.email, email: auth.account.email, phone: auth.account.phone || "", source: "cuenta" } });
  await prisma.customerAccount.update({ where: { id: auth.account.id }, data: { customerId: created.id } });
  return created.id;
}

async function load(id: string) {
  const [customer, dates] = await Promise.all([
    prisma.customer.findUnique({ where: { id }, select: { wishlist: true } }),
    prisma.customerDate.findMany({ where: { customerId: id }, orderBy: { date: "asc" } })
  ]);
  const wishlist = Array.isArray(customer?.wishlist) ? (customer!.wishlist as unknown[]).filter((item): item is string => typeof item === "string") : [];
  return { wishlist, dates: dates.map((row) => ({ id: row.id, label: row.label || row.note || row.type, date: ymd(row.date) })) };
}

export async function GET() {
  const id = await customerId();
  if (!id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(await load(id), { headers: { "cache-control": "no-store" } });
}

export async function PUT(request: Request) {
  const id = await customerId();
  if (!id) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "bad_request" }, { status: 400 }); }
  const parsed = savedSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const wishlist = [...new Set(parsed.data.wishlist)];
  const current = await prisma.customerDate.findMany({ where: { customerId: id } });
  const key = (label: string, date: string) => `${label.toLowerCase()}|${date}`;
  const wanted = new Map(parsed.data.dates.map((item) => [key(item.label, item.date), item]));
  const keep = current.filter((row) => wanted.has(key(row.label || row.note || row.type, ymd(row.date))));
  const keepKeys = new Set(keep.map((row) => key(row.label || row.note || row.type, ymd(row.date))));
  await prisma.$transaction([
    prisma.customer.update({ where: { id }, data: { wishlist } }),
    prisma.customerDate.deleteMany({ where: { customerId: id, id: { notIn: keep.map((row) => row.id) } } }),
    ...[...wanted.entries()].filter(([k]) => !keepKeys.has(k)).map(([, item]) =>
      prisma.customerDate.create({ data: { customerId: id, type: "special", label: item.label, date: new Date(`${item.date}T12:00:00Z`) } })
    )
  ]);
  return NextResponse.json(await load(id));
}
