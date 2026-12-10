"use server";

import { revalidatePath } from "next/cache";
import { changeCustomerPassword, getCustomer, requestPasswordChangeCode, setCustomerPassword } from "@/lib/customer-auth";
import { prisma } from "@/lib/prisma";
import { ensureCustomerForAccount } from "@/lib/customer-profile";
import type { PasswordEvaluation } from "@/lib/password-rules";

export type SecurityState = {
  status: "idle" | "ok" | "error" | "code-sent";
  /** true cuando ya se envió el código y falta escribirlo. */
  awaitingCode?: boolean;
  maskedEmail?: string;
  devCode?: string;
  message?: string;
  evaluation?: PasswordEvaluation;
};

// Cambio de contraseña en dos pasos: "send" comprueba los datos y envía un código al correo;
// "save" exige ese código (guardado en la base de datos) antes de cambiar la contraseña.
export async function updatePasswordAction(prev: SecurityState, formData: FormData): Promise<SecurityState> {
  const customer = await getCustomer();
  if (!customer) return { ...prev, status: "error", message: "unauthorized" };

  const locale = String(formData.get("locale") ?? "es") === "en" ? "en" : "es";
  const intent = String(formData.get("intent") ?? "send");
  const current = String(formData.get("current") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (intent === "cancel") return { status: "idle" };
  if (password !== confirm) return { ...prev, status: "error", message: "password-mismatch" };

  if (intent !== "save") {
    const sent = await requestPasswordChangeCode(customer.account.id, current, password);
    if (!sent.ok) return { ...prev, status: "error", message: sent.error, evaluation: sent.evaluation };
    return { status: "code-sent", awaitingCode: true, maskedEmail: sent.maskedEmail, devCode: sent.devCode };
  }

  const code = String(formData.get("code") ?? "");
  const result = customer.account.passwordHash
    ? await changeCustomerPassword(customer.account.id, customer.sessionId, current, password, code)
    : await setCustomerPassword(customer.account.id, password, code);

  if (!result.ok) {
    const restart = result.error === "expired" || result.error === "too-many-attempts" || result.error === "not-found";
    return { ...prev, status: "error", awaitingCode: !restart, message: result.error, evaluation: result.evaluation };
  }

  revalidatePath(`/${locale}/cuenta`);
  return { status: "ok" };
}

export type ProfileState = {
  status: "idle" | "ok" | "error";
  message?: string;
};

export async function updateProfileAction(prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const customer = await getCustomer();
  if (!customer) return { ...prev, status: "error", message: "unauthorized" };

  const locale = String(formData.get("locale") ?? "es") === "en" ? "en" : "es";
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();

  if (name.length < 2 || name.length > 80) return { ...prev, status: "error", message: "invalid-name" };
  if (phone && !/^\+?\d{8,15}$/.test(phone.replace(/[\s()-]/g, ""))) return { ...prev, status: "error", message: "invalid-phone" };

  await prisma.customerAccount.update({
    where: { id: customer.account.id },
    data: { name, phone: phone || null }
  });

  const customerRecord = await ensureCustomerForAccount({ ...customer.account, name, phone: phone || null });
  await prisma.customer.update({
    where: { id: customerRecord.id },
    data: { name, phone }
  });

  revalidatePath(`/${locale}/cuenta`);
  return { status: "ok" };
}

export async function saveAddressAction(formData: FormData) {
  const customer = await getCustomer();
  if (!customer) return;
  const locale = String(formData.get("locale") ?? "es") === "en" ? "en" : "es";
  const label = String(formData.get("label") ?? "").trim() || "Casa";
  const address = String(formData.get("address") ?? "").trim();
  const reference = String(formData.get("reference") ?? "").trim();
  if (address.length < 5) return;

  const customerRecord = await ensureCustomerForAccount(customer.account);
  const isDefault = formData.get("isDefault") === "on";
  if (isDefault) {
    await prisma.customerAddress.updateMany({ where: { customerId: customerRecord.id }, data: { isDefault: false } });
  }
  await prisma.customerAddress.create({
    data: {
      customerId: customerRecord.id,
      label,
      address,
      reference: reference || null,
      isDefault
    }
  });
  revalidatePath(`/${locale}/cuenta`);
}

export async function deleteAddressAction(formData: FormData) {
  const customer = await getCustomer();
  if (!customer) return;
  const locale = String(formData.get("locale") ?? "es") === "en" ? "en" : "es";
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const customerRecord = await ensureCustomerForAccount(customer.account);
  await prisma.customerAddress.deleteMany({ where: { id, customerId: customerRecord.id } });
  revalidatePath(`/${locale}/cuenta`);
}
