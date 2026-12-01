export const site = {
  name: "Yahi@rte",
  tagline: { es: "Decoración & Eventos", en: "Decor & Events" },
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://yahi-arte.vercel.app").replace(/\/$/, ""),
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP ?? "5355555555",
  email: process.env.NEXT_PUBLIC_EMAIL ?? "hola@yahi-arte.com",
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM ?? "https://instagram.com/yahi.arte",
  facebook: process.env.NEXT_PUBLIC_FACEBOOK ?? "https://facebook.com/yahi.arte",
  address: "[DIRECCIÓN] La Habana, Cuba",
  hours: { es: "Lun a sáb, 9:00 – 18:00", en: "Mon to Sat, 9:00 – 18:00" },
  cupRate: Number(process.env.NEXT_PUBLIC_CUP_RATE ?? 350)
};
