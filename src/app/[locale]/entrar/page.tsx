import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { getCustomer } from "@/lib/customer-auth";
import { safeRelativePath } from "@/lib/safe-redirect";
import { AuthLauncher } from "@/components/auth-launcher";
import { Orchid } from "@/components/artwork";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const copy = {
  es: {
    eyebrow: "Tu cuenta",
    title: "Entra a Yahi@rte",
    lead: "Guarda tus favoritos, tus fechas especiales y sigue tus pedidos desde un solo lugar.",
    open: "Entrar o crear cuenta",
    guest: "¿Solo quieres comprar? No necesitas cuenta: añade al carrito y paga como invitado.",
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
    open: "Sign in or create account",
    guest: "Just want to shop? No account needed: add to cart and check out as a guest.",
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
  searchParams: Promise<{ next?: string; error?: string; modo?: string; email?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) redirect("/es/entrar");
  const locale = raw as Locale;
  const { next: rawNext, error: rawError, modo, email: rawEmail } = await searchParams;
  const mode = modo === "registro" ? "create" : modo === "recuperar" ? "reset" : "login";
  const email = typeof rawEmail === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail.slice(0, 120) : "";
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
      <Orchid className="pointer-events-none absolute -left-16 top-0 h-80 w-auto text-forest/[0.05] dark:text-ivory/[0.05]" strokeWidth={0.9} />
      <div className="relative grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
        <div data-reveal className="hidden lg:block">
          <p className="mt-8 text-xs uppercase tracking-[0.3em] text-champagne-deep dark:text-champagne">{t.eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink dark:text-ivory">{t.title}</h1>
          <p className="mt-4 max-w-md text-sm text-muted dark:text-ivory/60">{t.lead}</p>
        </div>
        <div data-reveal style={{ animationDelay: "100ms" }} className="border border-line bg-paper p-4 sm:p-7 dark:border-ivory/10 dark:bg-night-soft">
          {googleError && (
            <p
              role="alert"
              className="mb-4 rounded-btn border border-error/30 bg-error/10 px-4 py-3 text-sm text-error dark:text-error-soft"
            >
              {googleError}
            </p>
          )}
          <p className="text-sm text-muted dark:text-ivory/60 lg:hidden">{t.lead}</p>
          <div className="mt-4 lg:mt-0">
            <AuthLauncher mode={mode} email={email} next={next || `/${locale}/cuenta`} label={t.open} autoOpen={!googleError} />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted dark:text-ivory/55">{t.guest}</p>
        </div>
      </div>
    </section>
  );
}
