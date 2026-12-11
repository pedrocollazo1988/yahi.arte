/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"], qualities: [60, 75] },
  async headers() {
    // Política de seguridad de contenido: solo se cargan scripts propios (y GA4 si se activa),
    // los datos solo van a direcciones https y la web no se puede meter en marcos ajenos.
    // Next.js mete pequeños scripts en línea al generar las páginas, por eso 'unsafe-inline'.
    const dev = process.env.NODE_ENV !== "production";
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com`,
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https:",
      "media-src 'self' blob: https:",
      "font-src 'self' data:",
      "connect-src 'self' https:",
      "frame-src 'self' https://www.openstreetmap.org",
      "form-action 'self'",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      ...(dev ? [] : ["upgrade-insecure-requests"])
    ].join("; ");
    return [
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, max-age=0" }, { key: "Service-Worker-Allowed", value: "/" }] },
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
          ...(process.env.SITE_PREVIEW === "1" || /hostingersite\.com/.test(process.env.NEXT_PUBLIC_SITE_URL ?? "") ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : [])
        ]
      }
    ];
  },
  async redirects() {
    return [
      { source: "/regalos/:ocasion", destination: "/es/regalos/:ocasion", permanent: true },
      { source: "/regalos", destination: "/es/catalogo", permanent: false },
      { source: "/:locale(es|en)/regalos", destination: "/:locale/catalogo", permanent: false },
      { source: "/combos/dia-de-las-madres", destination: "/es/combos?ocasion=dia-de-las-madres", permanent: false }
    ];
  }
};
export default nextConfig;
