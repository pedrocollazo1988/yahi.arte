"use server";

import { redirect } from "next/navigation";
import {
  clearPendingPasswordTwoFactor,
  completePasswordTwoFactor,
  isValidEmail,
  normalizeEmail,
  registerCustomer,
  requestCustomerCode,
  requestPasswordResetCode,
  resetCustomerPassword,
  resendPasswordTwoFactor,
  signOutCustomer,
  startCustomerRegistration,
  startPasswordLogin
} from "@/lib/customer-auth";
import type { PasswordEvaluation } from "@/lib/password-rules";
import { safeRelativePath } from "@/lib/safe-redirect";

export type PasswordFlowState = {
  step: "credentials" | "2fa";
  email: string;
  maskedEmail?: string;
  status: "idle" | "sent" | "error";
  message?: string;
  devCode?: string;
  emailConfigured?: boolean;
};

export type RegisterFlowState = {
  step: "details" | "code";
  email: string;
  status: "idle" | "sent" | "error";
  message?: string;
  devCode?: string;
  emailConfigured?: boolean;
  evaluation?: PasswordEvaluation;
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

export async function registerFlowAction(prev: RegisterFlowState, formData: FormData): Promise<RegisterFlowState> {
  const intent = String(formData.get("intent") ?? "start");
  const email = normalizeEmail(String(formData.get("email") ?? prev.email ?? ""));
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const locale = readLocale(formData.get("locale"));
  const next = safeNext(formData.get("next"));

  if (intent === "cancel") {
    return { step: "details", email, status: "idle" };
  }

  if (intent === "resend") {
    const result = await requestCustomerCode(email, "create");
    if (!result.ok) return { ...prev, step: "code", status: "error", message: result.error };
    return {
      ...prev,
      step: "code",
      status: "sent",
      devCode: result.devCode,
      emailConfigured: result.emailConfigured
    };
  }

  if (!isValidEmail(email)) {
    return { ...prev, step: prev.step, email, status: "error", message: "invalid-email" };
  }
  if (password !== confirm) {
    return { ...prev, step: prev.step, email, status: "error", message: "password-mismatch" };
  }

  if (intent === "verify") {
    const result = await registerCustomer(email, password, String(formData.get("code") ?? ""));
    if (!result.ok) {
      return { ...prev, step: "code", email, status: "error", message: result.error, evaluation: result.evaluation };
    }
    redirect(next || `/${locale}/cuenta`);
  }

  const result = await startCustomerRegistration(email, password);
  if (!result.ok) {
    return { ...prev, step: "details", email, status: "error", message: result.error, evaluation: result.evaluation };
  }
  return {
    step: "code",
    email,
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
