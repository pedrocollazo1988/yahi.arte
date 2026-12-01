import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Panel | Yahi@rte", template: "%s | Panel Yahi@rte" },
  description: "Panel interno de Yahi@rte Decoración & Eventos.",
  robots: { index: false, follow: false, nocache: true }
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
