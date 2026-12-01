import type { Metadata, Viewport } from "next";
import { Inter, Parisienne, Playfair_Display } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import { isLocale, locales, ui, tr, type Locale } from "@/lib/i18n";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";
import { ThemeProvider } from "@/components/theme-provider";
import { LocaleProvider } from "@/components/locale";
import { StoreProvider } from "@/components/store-provider";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { WhatsAppFloat } from "@/components/whatsapp-float";
import { CookieBanner } from "@/components/cookie-banner";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const parisienne = Parisienne({ weight: "400", subsets: ["latin"], variable: "--font-parisienne", display: "swap" });

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FAF7F2" },
    { media: "(prefers-color-scheme: dark)", color: "#0d0d0d" }
  ],
  width: "device-width",
  initialScale: 1
};

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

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

  return (
    <html lang={locale === "es" ? "es-CU" : "en"} suppressHydrationWarning className={`${playfair.variable} ${inter.variable} ${parisienne.variable}`}>
      <body className="min-h-screen bg-ivory font-sans text-ink antialiased dark:bg-[#0d0d0d] dark:text-white">
        <ThemeProvider>
          <LocaleProvider locale={locale}>
            <StoreProvider>
              <a href="#main" className="skip-link">{tr(ui.common.skipToContent, locale)}</a>
              <Header />
              <main id="main">{children}</main>
              <Footer locale={locale} />
              <WhatsAppFloat locale={locale} />
              <CookieBanner locale={locale} />
            </StoreProvider>
          </LocaleProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
