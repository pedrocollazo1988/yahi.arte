import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { hasPendingTwoFactor } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthShell } from "@/components/admin/auth-shell";
import { TwoFactorForm } from "@/components/admin/two-factor-form";
import { adminT } from "@/lib/admin-i18n";

export const metadata: Metadata = { title: "Verificación", robots: { index: false, follow: false } };

export default async function TwoFactorPage() {
  if (!(await hasPendingTwoFactor())) redirect("/admin/login");
  const locale = await getAdminLocale();
  return (
    <ThemeProvider>
      <AuthShell locale={locale} title={adminT(locale, "auth.twoFactorTitle")} text={adminT(locale, "auth.twoFactorText")}>
        <TwoFactorForm locale={locale} />
      </AuthShell>
    </ThemeProvider>
  );
}
