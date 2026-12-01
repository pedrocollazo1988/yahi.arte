import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Yahi@rte Decoración & Eventos",
    short_name: "Yahi@rte",
    description: "Regalos y decoración de eventos en Cuba.",
    start_url: "/es",
    display: "standalone",
    background_color: "#FAF7F2",
    theme_color: "#B08D57",
    lang: "es-CU",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
    ]
  };
}
