import type { Metadata, Viewport } from "next";
import { Inter, Parisienne, Playfair_Display } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const parisienne = Parisienne({ weight: "400", subsets: ["latin"], variable: "--font-parisienne", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  authors: [{ name: site.name }],
  creator: site.name,
  icons: { icon: "/icon.png", apple: "/apple-icon.png" },
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: true, address: true, email: true }
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F7F4EE" },
    { media: "(prefers-color-scheme: dark)", color: "#0D0D0D" }
  ],
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning className={`${playfair.variable} ${inter.variable} ${parisienne.variable}`}>
      <body className="min-h-screen bg-ivory font-sans text-ink antialiased dark:bg-[#0d0d0d] dark:text-white">
        {children}
      </body>
    </html>
  );
}
