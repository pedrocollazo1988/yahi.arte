"use server";

import { redirect } from "next/navigation";
import {
  clearPendingPasswordTwoFactor,
  completePasswordTwoFactor,
  isValidEmail,
  normalizeEmail,
  requestCustomerCode,
  requestPasswordResetCode,
  resetCustomerPassword,
  resendPasswordTwoFactor,
  signOutCustomer,
  startPasswordLogin,
  verifyCustomerCode
} from "@/lib/customer-auth";
import type { PasswordEvaluation } from "@/lib/password-rules";
import { safeRelativePath } from "@/lib/safe-redirect";

export type CodeState = {
  step: "email" | "code";
  email: string;
  status: "idle" | "sent" | "error";
  message?: string;
  devCode?: string;
  emailConfigured?: boolean;
};

export type PasswordFlowState = {
  step: "credentials" | "2fa";
  email: string;
  maskedEmail?: string;
  status: "idle" | "sent" | "error";
  message?: string;
  devCode?: string;
  emailConfigured?: boolean;
};

export type ResetFlowState = {
  step: "email" | "code";
  email: string;
  status: "idle" | "sent" | "error";
  message?: string;
  devCode?: string;
  evaluation?: PasswordEvaluation;
};

const safeNext = (value: FormDataEntryValue | null) => safeRelativePath(value);

const readLocale = (value: FormDataEntryValue | null) =>
  String(value ?? "es") === "en" ? "en" : "es";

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
  const locale = readLocale(formData.get("locale"));
  const result = await verifyCustomerCode(email, code);
  if (!result.ok) {
    return { ...prev, step: "code", email, status: "error", message: result.error };
  }
  redirect(next || `/${locale}/cuenta`);
}

export async function passwordFlowAction(prev: PasswordFlowState, formData: FormData): Promise<PasswordFlowState> {
  const intent = String(formData.get("intent") ?? "login");
  const email = normalizeEmail(String(formData.get("email") ?? prev.email ?? ""));
  const locale = readLocale(formData.get("locale"));
  const next = safeNext(formData.get("next"));

  if (intent === "cancel") {
    await clearPendingPasswordTwoFactor();
    return { step: "credentials", email: "", status: "idle" };
  }

  if (intent === "resend") {
    const result = await resendPasswordTwoFactor();
    if (!result.ok) return { ...prev, step: "2fa", status: "error", message: result.error };
    return {
      ...prev,
      step: "2fa",
      status: "sent",
      devCode: result.devCode,
      emailConfigured: result.emailConfigured
    };
  }

  if (intent === "verify") {
    const result = await completePasswordTwoFactor(String(formData.get("code") ?? ""));
    if (!result.ok) return { ...prev, step: "2fa", status: "error", message: result.error };
    redirect(result.next || `/${result.locale}/cuenta`);
  }

  const result = await startPasswordLogin(email, String(formData.get("password") ?? ""), next, locale);
  if (!result.ok) {
    return { ...prev, step: "credentials", email, status: "error", message: result.error };
  }
  return {
    step: "2fa",
    email,
    maskedEmail: result.maskedEmail,
    status: "sent",
    devCode: result.devCode,
    emailConfigured: result.emailConfigured
  };
}

export async function passwordResetAction(prev: ResetFlowState, formData: FormData): Promise<ResetFlowState> {
  const resend = formData.get("resend") === "1";
  const intent = resend ? "request" : String(formData.get("intent") ?? "request");
  const email = normalizeEmail(String(formData.get("email") ?? prev.email ?? ""));
  const locale = readLocale(formData.get("locale"));

  if (intent === "request") {
    if (!isValidEmail(email)) {
      return { ...prev, step: "email", email, status: "error", message: "invalid-email" };
    }
    const result = await requestPasswordResetCode(email);
    if (!result.ok) {
      return { ...prev, step: "email", email, status: "error", message: result.error };
    }
    return { step: "code", email, status: "sent", devCode: result.devCode };
  }

  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password !== confirm) {
    return { ...prev, step: "code", email, status: "error", message: "password-mismatch" };
  }

  const result = await resetCustomerPassword(email, String(formData.get("code") ?? ""), password);
  if (!result.ok) {
    return { ...prev, step: "code", email, status: "error", message: result.error, evaluation: result.evaluation };
  }
  redirect(`/${locale}/cuenta`);
}

export async function signOutAction(formData: FormData) {
  const locale = readLocale(formData.get("locale"));
  await signOutCustomer();
  redirect(`/${locale}`);
}
