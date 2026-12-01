"use server";

import { redirect } from "next/navigation";
import {
  isValidEmail,
  normalizeEmail,
  requestCustomerCode,
  signOutCustomer,
  verifyCustomerCode
} from "@/lib/customer-auth";

export type CodeState = {
  step: "email" | "code";
  email: string;
  status: "idle" | "sent" | "error";
  message?: string;
  devCode?: string;
  emailConfigured?: boolean;
};

const safeNext = (value: FormDataEntryValue | null) => {
  const raw = typeof value === "string" ? value : "";
  return raw.startsWith("/") && !raw.startsWith("//") ? raw : "";
};

export async function sendCodeAction(prev: CodeState, formData: FormData): Promise<CodeState> {
  const email = normalizeEmail(String(formData.get("email") ?? ""));
  if (!isValidEmail(email)) {
    return { ...prev, step: "email", email, status: "error", message: "invalid-email" };
  }
  const result = await requestCustomerCode(email);
  if (!result.ok) {
    return { ...prev, step: "email", email, status: "error", message: result.error };
  }
  return {
    step: "code",
    email,
    status: "sent",
    devCode: result.devCode,
    emailConfigured: result.emailConfigured
  };
}

export async function verifyCodeAction(prev: CodeState, formData: FormData): Promise<CodeState> {
  const email = normalizeEmail(String(formData.get("email") ?? prev.email ?? ""));
  const code = String(formData.get("code") ?? "");
  const next = safeNext(formData.get("next"));
  const locale = String(formData.get("locale") ?? "es") === "en" ? "en" : "es";
  const result = await verifyCustomerCode(email, code);
  if (!result.ok) {
    return { ...prev, step: "code", email, status: "error", message: result.error };
  }
  redirect(next || `/${locale}/cuenta`);
}

export async function signOutAction(formData: FormData) {
  const locale = String(formData.get("locale") ?? "es");
  await signOutCustomer();
  redirect(`/${locale}`);
}
