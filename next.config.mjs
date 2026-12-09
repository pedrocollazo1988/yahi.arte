/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
          { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          ...(process.env.SITE_PREVIEW === "1" || /hostingersite\.com/.test(process.env.NEXT_PUBLIC_SITE_URL ?? "") ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : [])
        ]
      }
    ];
  },
  async redirects() {
    return [
      { source: "/regalos/cumpleanos", destination: "/es/catalogo?ocasion=cumpleanos", permanent: false },
      { source: "/regalos", destination: "/es/catalogo", permanent: false },
      { source: "/combos/dia-de-las-madres", destination: "/es/combos?ocasion=dia-de-las-madres", permanent: false }
    ];
  }
};
export default nextConfig;
