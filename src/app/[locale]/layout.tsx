import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales, ui, tr, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ThemeProvider } from "@/components/theme-provider";
import { LocaleProvider } from "@/components/locale";
import { StoreProvider } from "@/components/store-provider";
import { CustomerProvider } from "@/components/customer-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { MobileTabBar } from "@/components/mobile-tab-bar";
import { CookieBanner } from "@/components/cookie-banner";
import { ScrollReveal } from "@/components/scroll-reveal";
import { SmoothScroll } from "@/components/smooth-scroll";
import { PageTransition } from "@/components/page-transition";
import { BrandLoader } from "@/components/brand-loader";
import { MiniCart } from "@/components/mini-cart";
import { AnalyticsScript } from "@/components/analytics-script";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { MotionProvider } from "@/components/motion-provider";
import { getHiddenPublicPaths } from "@/lib/content-store";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  const title = loc === "es"
    ? "Yahi@rte | Regalos y decoración de eventos en Cuba"
    : "Yahi@rte | Gifts and event decor in Cuba";
  const description = loc === "es"
    ? "Tienda online de regalos, combos y decoración de eventos en Cuba. Flores, chocolates, cestas y montajes para bodas, quinceañeros y cumpleaños."
    : "Online shop for gifts, gift sets and event decor in Cuba. Flowers, chocolates, hampers and setups for weddings, quinceañeras and birthdays.";
  return {
    ...buildMetadata({ title, description, locale: loc, path: `/${loc}` }),
    metadataBase: new URL(site.url),
    title: { default: title, template: `%s | ${site.name}` },
    applicationName: site.name,
    authors: [{ name: site.name }],
    creator: site.name,
    icons: { icon: "/icon.png", apple: "/apple-icon.png" },
    manifest: "/manifest.webmanifest",
    formatDetection: { telephone: true, address: true, email: true }
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw as Locale;
  const hidden = await getHiddenPublicPaths();

  return (
    <ThemeProvider>
      <LocaleProvider locale={locale}>
        <CustomerProvider>
        <StoreProvider>
          <MotionProvider>
          <noscript><style>{`[data-reveal]{opacity:1!important;translate:none!important}`}</style></noscript>
          <BrandLoader />
          <SmoothScroll />
          <ScrollReveal />
          <a href="#main" className="skip-link">{tr(ui.common.skipToContent, locale)}</a>
          <Header hidden={hidden} />
          <main id="main" className="pb-16 md:pb-0"><PageTransition>{children}</PageTransition></main>
          <Footer locale={locale} hidden={hidden} />
          <MiniCart locale={locale} />
          <WhatsAppFloat locale={locale} />
          <MobileTabBar locale={locale} />
          <CookieBanner locale={locale} />
          <AnalyticsScript />
          <Analytics />
          <SpeedInsights />
          </MotionProvider>
        </StoreProvider>
        </CustomerProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
