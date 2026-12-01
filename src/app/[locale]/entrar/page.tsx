import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isLocale, type Locale } from "@/lib/i18n";
import { emailConfigured, getCustomer, googleConfigured } from "@/lib/customer-auth";
import { LoginForm } from "@/components/login-form";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { robots: { index: false, follow: false } };

const copy = {
  es: {
    eyebrow: "Tu cuenta",
    title: "Entra a Yahi@rte",
    lead: "Guarda tus favoritos, tus fechas especiales y sigue tus pedidos desde un solo lugar."
  },
  en: {
    eyebrow: "Your account",
    title: "Sign in to Yahi@rte",
    lead: "Keep your favourites, special dates and orders in one place."
  }
} as const;

export default async function LoginPage({
  params,
  searchParams
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ next?: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) redirect("/es/entrar");
  const locale = raw as Locale;
  const { next: rawNext } = await searchParams;
  const next = typeof rawNext === "string" && rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "";

  const customer = await getCustomer();
  if (customer) redirect(next || `/${locale}/cuenta`);

  const t = copy[locale];

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-16">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div className="hidden lg:block">
          <Logo size="lg" />
          <p className="mt-8 text-xs uppercase tracking-[0.3em] text-copper">{t.eyebrow}</p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-ink dark:text-white">{t.title}</h1>
          <p className="mt-4 max-w-md text-sm text-muted dark:text-white/60">{t.lead}</p>
        </div>
        <div className="rounded-3xl border border-ink/8 bg-white p-6 shadow-sm sm:p-8 dark:border-white/10 dark:bg-[#101010]">
          <div className="mb-6 lg:hidden">
            <Logo size="md" />
          </div>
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
