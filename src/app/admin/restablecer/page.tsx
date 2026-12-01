import type { Metadata } from "next";
import { getAdminLocale } from "@/lib/admin-locale";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthShell } from "@/components/admin/auth-shell";
import { ResetPasswordForm } from "@/components/admin/reset-forms";
import { adminT } from "@/lib/admin-i18n";

export const metadata: Metadata = { title: "Nueva contraseña", robots: { index: false, follow: false } };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const locale = await getAdminLocale();
  const { token } = await searchParams;
  return (
    <ThemeProvider>
      <AuthShell locale={locale} title={adminT(locale, "auth.resetTitle")} text={adminT(locale, "auth.resetText")}>
        {token ? <ResetPasswordForm locale={locale} token={token} /> : <p className="text-sm text-muted dark:text-white/50">{adminT(locale, "common.error")}</p>}
      </AuthShell>
    </ThemeProvider>
  );
}
