"use server";

import { revalidatePath } from "next/cache";
import { changeCustomerPassword, getCustomer, setCustomerPassword } from "@/lib/customer-auth";
import type { PasswordEvaluation } from "@/lib/password-rules";

export type SecurityState = {
  status: "idle" | "ok" | "error";
  message?: string;
  evaluation?: PasswordEvaluation;
};

export async function updatePasswordAction(prev: SecurityState, formData: FormData): Promise<SecurityState> {
  const customer = await getCustomer();
  if (!customer) return { ...prev, status: "error", message: "unauthorized" };

  const locale = String(formData.get("locale") ?? "es") === "en" ? "en" : "es";
  const current = String(formData.get("current") ?? "");
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password !== confirm) return { ...prev, status: "error", message: "password-mismatch" };

  const result = customer.account.passwordHash
    ? await changeCustomerPassword(customer.account.id, customer.sessionId, current, password)
    : await setCustomerPassword(customer.account.id, password);

  if (!result.ok) return { ...prev, status: "error", message: result.error, evaluation: result.evaluation };

  revalidatePath(`/${locale}/cuenta`);
  return { status: "ok" };
}
