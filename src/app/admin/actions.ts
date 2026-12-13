"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "@/lib/memo";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { login, completeTwoFactor, logout, requestPasswordReset, resetPassword, requireAuth, requirePermission, setupTwoFactor, enableTwoFactor, disableTwoFactor, changePassword, revokeSession, revokeOtherSessions } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";
import { getRequestInfo } from "@/lib/request-info";
import { ADMIN_COOKIE } from "@/lib/admin-i18n";

export type ActionState = { error?: string; ok?: boolean; message?: string; codes?: string[] };

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
  remember: z.string().optional()
});

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    remember: formData.get("remember") ?? undefined
  });
  if (!parsed.success) return { error: "invalid" };
  const info = await getRequestInfo();
  const limit = rateLimit(`login:${info.ip ?? "unknown"}`, 10, 60_000);
  if (!limit.ok) return { error: "locked" };
  const result = await login(parsed.data.email, parsed.data.password, parsed.data.remember === "on");
  if (!result.ok) return { error: result.error };
  if (result.twoFactor) redirect("/admin/2fa");
  redirect("/admin");
}

const twoFactorSchema = z.object({ code: z.string().min(6).max(20) });

export async function verifyTwoFactorAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = twoFactorSchema.safeParse({ code: formData.get("code") });
  if (!parsed.success) return { error: "invalidCode" };
  const result = await completeTwoFactor(parsed.data.code);
  if (!result.ok) return { error: result.error === "expired" ? "invalidCode" : "invalidCode" };
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login?reason=loggedOut");
}

const resetRequestSchema = z.object({ email: z.string().email() });

export async function requestResetAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetRequestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { error: "invalid" };
  const info = await getRequestInfo();
  const limit = rateLimit(`reset:${info.ip ?? "unknown"}:${parsed.data.email}`, 3, 15 * 60_000);
  if (!limit.ok) return { ok: true, message: "sent" };
  await requestPasswordReset(parsed.data.email);
  return { ok: true, message: "sent" };
}

const resetSchema = z.object({
  token: z.string().min(10),
  password: z.string().min(10),
  confirm: z.string().min(10)
});

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirm: formData.get("confirm")
  });
  if (!parsed.success) return { error: "passwordShort" };
  if (parsed.data.password !== parsed.data.confirm) return { error: "passwordMismatch" };
  const result = await resetPassword(parsed.data.token, parsed.data.password);
  if (!result.ok) return { error: "invalid" };
  return { ok: true, message: "resetDone" };
}

export async function setAdminLocaleAction(locale: string) {
  const value = locale === "en" ? "en" : "es";
  const jar = await cookies();
  jar.set(ADMIN_COOKIE, value, { httpOnly: false, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 365 });
  revalidatePath("/admin", "layout");
}

const orderStatusSchema = z.enum(["PENDING", "PENDING_WHATSAPP", "PAYMENT_REVIEW", "PAID", "PREPARING", "READY", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RETURNED"]);

export async function updateOrderStatusAction(formData: FormData) {
  const auth = await requirePermission("orders.edit");
  const parsed = z.object({ orderId: z.string(), status: orderStatusSchema, note: z.string().optional() }).safeParse({
    orderId: formData.get("orderId"),
    status: formData.get("status"),
    note: formData.get("note") ?? undefined
  });
  if (!parsed.success) return;
  const order = await prisma.order.findUnique({ where: { id: parsed.data.orderId } });
  if (!order) return;
  await prisma.$transaction([
    prisma.order.update({ where: { id: order.id }, data: { status: parsed.data.status, cancelledAt: parsed.data.status === "CANCELLED" ? new Date() : order.cancelledAt } }),
    prisma.orderStatusHistory.create({ data: { orderId: order.id, fromStatus: order.status, toStatus: parsed.data.status, note: parsed.data.note, userId: auth.user.id, notifyCustomer: true } })
  ]);
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "orders", action: "status_changed", entity: "order", entityId: order.id, before: { status: order.status }, after: { status: parsed.data.status } });
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${order.id}`);
}

export async function confirmPaymentAction(formData: FormData) {
  const auth = await requirePermission("payments.confirm");
  const orderId = String(formData.get("orderId") ?? "");
  if (!orderId) return;
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { payments: true } });
  if (!order) return;
  const method = await prisma.paymentMethod.findFirst({ where: { active: true }, orderBy: { position: "asc" } });
  if (!method) return;
  await prisma.$transaction(async (tx) => {
    await tx.order.update({ where: { id: order.id }, data: { paymentStatus: "PAID", status: order.status === "PENDING" || order.status === "PAYMENT_REVIEW" ? "PAID" : order.status } });
    if (order.payments.length === 0) {
      await tx.payment.create({ data: { orderId: order.id, methodId: method.id, amountUsd: order.totalUsd, status: "PAID", paidAt: new Date(), confirmedById: auth.user.id } });
    } else {
      await tx.payment.updateMany({ where: { orderId: order.id }, data: { status: "PAID", paidAt: new Date(), confirmedById: auth.user.id } });
    }
    await tx.orderStatusHistory.create({ data: { orderId: order.id, fromStatus: order.status, toStatus: "PAID", note: "Pago confirmado desde el panel", userId: auth.user.id, notifyCustomer: true } });
  });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "payments", action: "payment_confirmed", entity: "order", entityId: order.id, before: { paymentStatus: order.paymentStatus }, after: { paymentStatus: "PAID" } });
  revalidatePath("/admin/pedidos");
  revalidatePath(`/admin/pedidos/${order.id}`);
}

const settingsSchema = z.object({
  businessName: z.string().min(2),
  businessEmail: z.string().email(),
  businessPhone: z.string().min(5),
  businessPhone2: z.string().max(40).optional(),
  businessAddress: z.string().min(2),
  rate: z.coerce.number().positive()
});

export async function saveSettingsAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requirePermission("settings.edit");
  const parsed = settingsSchema.safeParse({
    businessName: formData.get("businessName"),
    businessEmail: formData.get("businessEmail"),
    businessPhone: formData.get("businessPhone"),
    businessPhone2: String(formData.get("businessPhone2") ?? "").trim(),
    businessAddress: formData.get("businessAddress"),
    rate: formData.get("rate")
  });
  if (!parsed.success) return { error: "invalid" };
  const current = await prisma.setting.findUnique({ where: { key: "business" } });
  const currentValue = current?.value && typeof current.value === "object" && !Array.isArray(current.value)
    ? (current.value as Record<string, unknown>)
    : {};
  await prisma.setting.upsert({
    where: { key: "business" },
    update: { value: { ...currentValue, name: parsed.data.businessName, email: parsed.data.businessEmail, phone: parsed.data.businessPhone, phone2: parsed.data.businessPhone2 ?? "", address: parsed.data.businessAddress } },
    create: { key: "business", value: { name: parsed.data.businessName, email: parsed.data.businessEmail, phone: parsed.data.businessPhone, phone2: parsed.data.businessPhone2 ?? "", address: parsed.data.businessAddress } }
  });
  await prisma.exchangeRate.create({ data: { base: "USD", quote: "CUP", rate: parsed.data.rate, createdById: auth.user.id } });
  await prisma.setting.upsert({
    where: { key: "currency" },
    update: { value: { base: "USD", quote: "CUP", rate: parsed.data.rate, lastUpdated: new Date().toISOString() } },
    create: { key: "currency", value: { base: "USD", quote: "CUP", rate: parsed.data.rate, lastUpdated: new Date().toISOString() } }
  });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: "updated", entity: "settings", after: { business: parsed.data.businessName, rate: parsed.data.rate } });
  revalidatePath("/admin/configuracion");
  return { ok: true, message: "saved" };
}

const nullableNumber = z.preprocess(
  (value) => (value === "" || value === null || value === undefined ? null : value),
  z.coerce.number().min(0).nullable()
);

const productSchema = z.object({
  productId: z.string().min(1),
  nameEs: z.string().trim().min(1),
  nameEn: z.string().trim().optional(),
  slug: z.string().trim().optional(),
  sku: z.string().trim().min(1),
  shortEs: z.string().trim().optional(),
  shortEn: z.string().trim().optional(),
  descriptionEs: z.string().trim().optional(),
  descriptionEn: z.string().trim().optional(),
  price: z.coerce.number().positive(),
  compareAt: nullableNumber,
  cost: nullableNumber,
  stock: z.coerce.number().int().min(0),
  lowStockThreshold: z.coerce.number().int().min(0).default(8),
  prepDays: z.coerce.number().int().min(0).default(1),
  status: z.enum(["ACTIVE", "DRAFT", "SOLD_OUT", "ARCHIVED"]),
  categoryId: z.string().min(1),
  seoTitle: z.string().trim().optional(),
  seoDescription: z.string().trim().optional()
});

const productSlug = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export async function updateProductAction(formData: FormData) {
  const auth = await requirePermission("catalog.edit");
  const rawId = String(formData.get("productId") ?? "");
  const parsed = productSchema.safeParse({
    productId: rawId,
    nameEs: formData.get("nameEs"),
    nameEn: formData.get("nameEn"),
    slug: formData.get("slug"),
    sku: formData.get("sku"),
    shortEs: formData.get("shortEs"),
    shortEn: formData.get("shortEn"),
    descriptionEs: formData.get("descriptionEs"),
    descriptionEn: formData.get("descriptionEn"),
    price: formData.get("price"),
    compareAt: formData.get("compareAt"),
    cost: formData.get("cost"),
    stock: formData.get("stock"),
    lowStockThreshold: formData.get("lowStockThreshold"),
    prepDays: formData.get("prepDays"),
    status: formData.get("status"),
    categoryId: formData.get("categoryId"),
    seoTitle: formData.get("seoTitle"),
    seoDescription: formData.get("seoDescription")
  });
  if (!parsed.success) redirect(rawId ? `/admin/productos/${rawId}?error=invalid` : "/admin/productos?error=invalid");

  const before = await prisma.product.findUnique({ where: { id: parsed.data.productId } });
  if (!before || before.deletedAt) redirect("/admin/productos?error=invalid");

  const category = await prisma.category.findFirst({ where: { id: parsed.data.categoryId, deletedAt: null }, select: { id: true } });
  if (!category) redirect(`/admin/productos/${before.id}?error=category`);

  const slug = productSlug(parsed.data.slug || parsed.data.nameEs);
  if (!slug) redirect(`/admin/productos/${before.id}?error=slug`);
  const sku = parsed.data.sku.toUpperCase();
  const [slugConflict, skuConflict] = await Promise.all([
    prisma.product.findFirst({ where: { slug, id: { not: before.id } }, select: { id: true } }),
    prisma.product.findFirst({ where: { sku, id: { not: before.id } }, select: { id: true } })
  ]);
  if (slugConflict) redirect(`/admin/productos/${before.id}?error=slug`);
  if (skuConflict) redirect(`/admin/productos/${before.id}?error=sku`);

  const nameEn = parsed.data.nameEn || parsed.data.nameEs;
  const data = {
    nameEs: parsed.data.nameEs,
    nameEn,
    slug,
    sku,
    shortEs: parsed.data.shortEs || parsed.data.nameEs,
    shortEn: parsed.data.shortEn || nameEn,
    descriptionEs: parsed.data.descriptionEs || parsed.data.nameEs,
    descriptionEn: parsed.data.descriptionEn || nameEn,
    priceUsd: parsed.data.price,
    compareAtUsd: parsed.data.compareAt,
    costUsd: parsed.data.cost,
    stock: parsed.data.stock,
    lowStockThreshold: parsed.data.lowStockThreshold,
    prepDays: parsed.data.prepDays,
    allowBackorder: formData.get("allowBackorder") === "on",
    status: parsed.data.status,
    categoryId: parsed.data.categoryId,
    seoTitle: parsed.data.seoTitle || null,
    seoDescription: parsed.data.seoDescription || null,
    publishedAt: parsed.data.status === "ACTIVE" ? before.publishedAt ?? new Date() : before.publishedAt,
    archivedAt: parsed.data.status === "ARCHIVED" ? before.archivedAt ?? new Date() : before.archivedAt
  };

  try {
    await prisma.$transaction(async (tx) => {
      await tx.product.update({ where: { id: before.id }, data });
      if (before.stock !== parsed.data.stock) {
        await tx.stockMovement.create({
          data: {
            productId: before.id,
            type: parsed.data.stock > before.stock ? "in" : "out",
            quantity: parsed.data.stock - before.stock,
            reason: "Ajuste desde ficha de producto",
            referenceType: "manual",
            userId: auth.user.id
          }
        });
      }
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      redirect(`/admin/productos/${before.id}?error=duplicate`);
    }
    throw error;
  }

  await logAudit({
    userId: auth.user.id,
    actorEmail: auth.user.email,
    module: "catalog",
    action: "product_updated",
    entity: "product",
    entityId: before.id,
    before: { nameEs: before.nameEs, slug: before.slug, sku: before.sku, priceUsd: before.priceUsd, stock: before.stock, status: before.status, categoryId: before.categoryId },
    after: { nameEs: data.nameEs, slug: data.slug, sku: data.sku, priceUsd: data.priceUsd, stock: data.stock, status: data.status, categoryId: data.categoryId }
  });
  revalidatePath("/admin/productos");
  revalidatePath(`/admin/productos/${before.id}`);
  revalidatePath("/admin/inventario");
  revalidatePath("/admin/categorias");
  redirect(`/admin/productos/${before.id}?saved=product`);
}

const eventStatusSchema = z.enum(["NEW", "CONTACTED", "QUOTE_SENT", "DEPOSIT_RECEIVED", "CONFIRMED", "COMPLETED", "LOST"]);

export async function updateEventStatusAction(formData: FormData) {
  const auth = await requirePermission("events.edit");
  const parsed = z.object({ requestId: z.string(), status: eventStatusSchema, note: z.string().optional() }).safeParse({
    requestId: formData.get("requestId"),
    status: formData.get("status"),
    note: formData.get("note") ?? undefined
  });
  if (!parsed.success) return;
  const before = await prisma.eventRequest.findUnique({ where: { id: parsed.data.requestId } });
  if (!before) return;
  await prisma.eventRequest.update({
    where: { id: before.id },
    data: {
      status: parsed.data.status,
      firstResponseAt: before.firstResponseAt ?? (parsed.data.status !== "NEW" ? new Date() : null),
      lostReason: parsed.data.status === "LOST" ? parsed.data.note : before.lostReason
    }
  });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "events", action: "request_status_changed", entity: "event_request", entityId: before.id, before: { status: before.status }, after: { status: parsed.data.status } });
  revalidatePath("/admin/eventos");
  revalidatePath(`/admin/eventos/${before.id}`);
}

export async function startTwoFactorAction() {
  const auth = await requireAuth();
  await setupTwoFactor(auth.user.id);
  revalidatePath("/admin/perfil");
}

export async function enableTwoFactorAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requireAuth();
  const code = String(formData.get("code") ?? "");
  const result = await enableTwoFactor(auth.user.id, code);
  if (!result.ok) return { error: "invalidCode" };
  revalidatePath("/admin/perfil");
  return { ok: true, codes: result.codes };
}

export async function disableTwoFactorAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requireAuth();
  const result = await disableTwoFactor(auth.user.id, String(formData.get("password") ?? ""));
  if (!result.ok) return { error: "invalid" };
  revalidatePath("/admin/perfil");
  return { ok: true, message: "updated" };
}

export async function changePasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requireAuth();
  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (next.length < 10) return { error: "passwordShort" };
  if (next !== confirm) return { error: "passwordMismatch" };
  const result = await changePassword(auth.user.id, current, next);
  if (!result.ok) return { error: "invalid" };
  return { ok: true, message: "updated" };
}

export async function revokeSessionAction(formData: FormData) {
  const auth = await requireAuth();
  await revokeSession(String(formData.get("sessionId") ?? ""), auth.user.id);
  revalidatePath("/admin/perfil");
}

export async function revokeOtherSessionsAction() {
  const auth = await requireAuth();
  await revokeOtherSessions(auth.user.id, auth.session.id);
  revalidatePath("/admin/perfil");
}

const smtpSchema = z.object({
  host: z.string().trim().min(3).max(120),
  port: z.coerce.number().int().min(1).max(65535),
  user: z.string().trim().email(),
  fromName: z.string().trim().min(1).max(80),
  password: z.string().max(200).optional(),
  clear: z.string().optional()
});

export async function saveSmtpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requirePermission("settings.edit");
  const parsed = smtpSchema.safeParse({
    host: formData.get("host"),
    port: formData.get("port"),
    user: formData.get("user"),
    fromName: formData.get("fromName"),
    password: (formData.get("password") as string | null) ?? undefined,
    clear: (formData.get("clear") as string | null) ?? undefined
  });
  if (!parsed.success) return { error: "invalid" };
  const { saveSmtpSettings } = await import("@/lib/smtp");
  // Las contraseñas de aplicación de Gmail se muestran con espacios: se quitan al guardar.
  const password = parsed.data.password?.replace(/\s+/g, "") || undefined;
  await saveSmtpSettings({ ...parsed.data, password, clear: parsed.data.clear === "1" });
  await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: "updated", entity: "smtp", after: { host: parsed.data.host, port: parsed.data.port, user: parsed.data.user, passwordChanged: Boolean(password) } });
  revalidatePath("/admin/configuracion");
  return { ok: true, message: "saved" };
}

export async function testSmtpAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const auth = await requirePermission("settings.edit");
  const to = String(formData.get("to") || auth.user.email).trim();
  if (!z.string().email().safeParse(to).success) return { error: "invalid" };
  const { sendWithSmtp } = await import("@/lib/smtp");
  try {
    const result = await sendWithSmtp({
      to,
      subject: "Prueba de correo · Yahi@rte",
      text: "Si lees esto, la tienda ya puede enviar correos (códigos de acceso, pedidos y avisos).",
      html: "<p>Si lees esto, la tienda ya puede enviar correos (códigos de acceso, pedidos y avisos).</p>"
    });
    if (!result.ok) return { error: "not_configured", message: "Falta guardar el usuario y la contraseña de aplicación." };
    return { ok: true, message: `Correo de prueba enviado a ${to}.` };
  } catch (error) {
    return { error: "send_failed", message: error instanceof Error ? error.message.slice(0, 220) : "No se pudo enviar." };
  }
}
