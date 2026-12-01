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
  const databaseReady = Boolean(process.env.DATABASE_URL);

  return (
    <ThemeProvider>
      <AuthShell locale={locale} title={adminT(locale, "auth.title")} text={adminT(locale, "auth.subtitle")} back={false}>
        {databaseReady ? (
          <LoginForm locale={locale} reason={reason} demo={demo} />
        ) : (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500/20 dark:bg-amber-900/20 dark:text-amber-100">
            {locale === "es"
              ? "El panel aún no tiene base de datos configurada. Añade DATABASE_URL en Vercel y ejecuta las migraciones y el seed."
              : "The panel has no database configured yet. Add DATABASE_URL in Vercel, then run the migrations and seed."}
          </div>
        )}
      </AuthShell>
    </ThemeProvider>
  );
}
