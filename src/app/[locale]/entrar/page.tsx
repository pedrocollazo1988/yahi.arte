import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { emailConfigured, getCustomer, googleConfigured } from "@/lib/customer-auth";
import { safeRelativePath } from "@/lib/safe-redirect";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const copy = {
  es: {
    eyebrow: "Tu cuenta",
    title: "Entra a Yahi@rte",
    lead: "Guarda tus favoritos, tus fechas especiales y sigue tus pedidos desde un solo lugar.",
    googleErrors: {
      "google-config": "El acceso con Google no está configurado en este entorno.",
      "google-state": "La sesión de Google caducó. Inténtalo de nuevo.",
      "google-token": "No pudimos completar el acceso con Google. Inténtalo de nuevo.",
      "google-profile": "No pudimos leer tu perfil de Google. Inténtalo de nuevo.",
      "google-email": "Tu cuenta de Google no tiene un correo verificado."
    }
  },
  en: {
    eyebrow: "Your account",
    title: "Sign in to Yahi@rte",
    lead: "Keep your favourites, special dates and orders in one place.",
    googleErrors: {
      "google-config": "Google sign-in is not configured in this environment.",
      "google-state": "Your Google session expired. Please try again.",
      "google-token": "We couldn't complete Google sign-in. Please try again.",
      "google-profile": "We couldn't read your Google profile. Please try again.",
      "google-email": "Your Google account has no verified email."
    }
  }
} as const;

export default async function LoginPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) redirect("/es/entrar");
  const locale = raw as Locale;
  const { next: rawNext, error: rawError } = await searchParams;
  const next = safeRelativePath(rawNext);

  const customer = await getCustomer();
  if (customer) redirect(next || `/${locale}/cuenta`);

  const t = copy[locale];
  const googleError =
    typeof rawError === "string" && rawError in t.googleErrors
      ? t.googleErrors[rawError as keyof typeof t.googleErrors]
      : null;

  return (
    <section className="relative mx-auto w-full max-w-6xl overflow-hidden px-4 py-6 sm:py-12">
      <div className="pointer-events-none absolute -left-24 top-0 h-80 w-80 rounded-full bg-copper/10 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-copper-deep/10 blur-3xl" aria-hidden />
      <div className="relative grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
        <div data-reveal className="hidden lg:block">
          <Logo size="lg" />
          <p className="mt-8 text-xs uppercase tracking-[0.3em] text-copper">{t.eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink dark:text-ivory">{t.title}</h1>
          <p className="mt-4 max-w-md text-sm text-muted dark:text-ivory/60">{t.lead}</p>
        </div>
        <div data-reveal style={{ animationDelay: "100ms" }} className="rounded-3xl border border-ink/8 bg-paper p-4 shadow-soft sm:p-7 dark:border-ivory/10 dark:bg-night-soft">
          {googleError && (
            <p
              role="alert"
              className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
            >
              {googleError}
            </p>
          )}
          <LoginForm
            locale={locale}
            next={next}
            googleEnabled={googleConfigured()}
            emailEnabled={emailConfigured()}
          />
        </div>
      </div>
    </section>
  );
}
