import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Great_Vibes, Manrope, Playfair_Display } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

const serif = Playfair_Display({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-serif", display: "swap" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const script = Great_Vibes({ weight: "400", subsets: ["latin"], variable: "--font-script", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/icon-192.png", type: "image/png", sizes: "192x192" }], apple: "/apple-icon.png" },
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: true, address: true, email: true }
};

export const viewport: Viewport = {
  themeColor: "#C8167B",
  width: "device-width",
  initialScale: 1
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const requestLocale = (await headers()).get("x-locale");
  const lang = requestLocale === "en" ? "en" : "es-CU";

  return (
    <html lang={lang} suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${script.variable}`}>
      <body className="min-h-screen bg-ivory font-sans text-ink antialiased dark:bg-night dark:text-ivory">
        {children}
      </body>
    </html>
  );
}
