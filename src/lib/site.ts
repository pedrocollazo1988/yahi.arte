export const site = {
  name: "Yahi@rte",
  tagline: { es: "Decoración & Eventos", en: "Decor & Events" },
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://yahi-arte.vercel.app").replace(/\/$/, ""),
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "5353221563",
  // Hasta que exista el buzón de yahiarte.com en Hostinger, la tienda usa el Gmail de siempre (Pedro, dic 2026).
  email: process.env.NEXT_PUBLIC_EMAIL && process.env.NEXT_PUBLIC_EMAIL !== "ventas@yahiarte.com" ? process.env.NEXT_PUBLIC_EMAIL : "yahiarte02@gmail.com",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM || "https://www.instagram.com/yahiarte/",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK ?? "https://facebook.com/yahi.arte",
  address: process.env.NEXT_PUBLIC_ADDRESS ?? "Artemisa, Cuba",
  locality: process.env.NEXT_PUBLIC_LOCALITY ?? "Artemisa",
  phone: process.env.NEXT_PUBLIC_PHONE ?? "+53 5 3221563",
  // Segundo contacto (Pedro, 12 dic 2026). También se cambia en Panel → Configuración → Negocio.
  phone2: process.env.NEXT_PUBLIC_PHONE_2 ?? "+53 5 8854794",
  // Vista previa (noindex): con SITE_PREVIEW=1 o mientras la web viva en un subdominio de prueba de Hostinger.
  preview: process.env.SITE_PREVIEW === "1" || /hostingersite\.com/.test(process.env.NEXT_PUBLIC_SITE_URL ?? ""),
  hours: { es: "Lun a sáb, 9:00 – 18:00", en: "Mon to Sat, 9:00 – 18:00" },
  cupRate: Number(process.env.NEXT_PUBLIC_CUP_RATE ?? 350)
};
