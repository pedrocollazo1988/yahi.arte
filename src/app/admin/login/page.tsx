import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAuth } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthShell } from "@/components/admin/auth-shell";
import { LoginForm } from "@/components/admin/login-form";
import { adminT } from "@/lib/admin-i18n";

export const metadata: Metadata = {
  title: "Acceso",
  robots: { index: false, follow: false }
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ reason?: string }> }) {
  const auth = await getAuth();
  if (auth) redirect("/admin");
  const locale = await getAdminLocale();
  const { reason } = await searchParams;
  const demo = process.env.NODE_ENV !== "production" && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD
    ? { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }
    : null;

  return (
    <ThemeProvider>
      <AuthShell locale={locale} title={adminT(locale, "auth.title")} text={adminT(locale, "auth.subtitle")} back={false}>
        <LoginForm locale={locale} reason={reason} demo={demo} />
      </AuthShell>
    </ThemeProvider>
  );
}
