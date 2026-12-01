import type { Metadata } from "next";
import { getAdminLocale } from "@/lib/admin-locale";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthShell } from "@/components/admin/auth-shell";
import { RequestResetForm } from "@/components/admin/reset-forms";
import { adminT } from "@/lib/admin-i18n";

export const metadata: Metadata = { title: "Recuperar contraseña", robots: { index: false, follow: false } };

export default async function RecoverPage() {
  const locale = await getAdminLocale();
  return (
    <ThemeProvider>
      <AuthShell locale={locale} title={adminT(locale, "auth.resetTitle")} text={adminT(locale, "auth.resetText")}>
        <RequestResetForm locale={locale} />
      </AuthShell>
    </ThemeProvider>
  );
}
