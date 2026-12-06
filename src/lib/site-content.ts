import { ui } from "./i18n";

export const contentPages = [
  { key: "home", labelEs: "Página de inicio", labelEn: "Home page" },
  { key: "combos", labelEs: "Combos", labelEn: "Gift sets" },
  { key: "services", labelEs: "Servicios", labelEn: "Services" },
  { key: "portfolio", labelEs: "Portafolio", labelEn: "Portfolio" },
  { key: "blog", labelEs: "Blog", labelEn: "Blog" }
] as const;

export type ContentPageKey = (typeof contentPages)[number]["key"];

export type SiteSectionSeed = {
  pageKey: ContentPageKey;
  sectionKey: string;
  eyebrowEs?: string;
  eyebrowEn?: string;
  titleEs?: string;
  titleEn?: string;
  textEs?: string;
  textEn?: string;
  ctaLabelEs?: string;
  ctaLabelEn?: string;
  ctaHref?: string;
  imageUrl?: string;
  settings?: Record<string, unknown>;
  position: number;
  visible?: boolean;
};

const pair = (value: { es: string; en: string }) => ({ es: value.es, en: value.en });

export const defaultSections: SiteSectionSeed[] = [
  {
    pageKey: "home",
    sectionKey: "hero",
    eyebrowEs: pair(ui.home.heroEyebrow).es,
    eyebrowEn: pair(ui.home.heroEyebrow).en,
    titleEs: pair(ui.home.heroTitle).es,
    titleEn: pair(ui.home.heroTitle).en,
    textEs: pair(ui.home.heroText).es,
    textEn: pair(ui.home.heroText).en,
    ctaLabelEs: pair(ui.common.buyGift).es,
    ctaLabelEn: pair(ui.common.buyGift).en,
    ctaHref: "/catalogo",
    settings: {
      secondaryCtaLabelEs: pair(ui.common.requestEvent).es,
      secondaryCtaLabelEn: pair(ui.common.requestEvent).en,
      secondaryCtaHref: "/solicitar-evento",
      badgeEs: "Hecho a mano en Cuba",
      badgeEn: "Handmade in Cuba",
      slides: [
        { src: "/hero/flores.jpg", altEs: "Ramo de flores artesanal", altEn: "Handmade flower bouquet", position: "center 45%" },
        { src: "/hero/mesa.jpg", altEs: "Mesa decorada para una celebración", altEn: "Table set for a celebration", position: "center" },
        { src: "/hero/regalos.jpg", altEs: "Regalo con lazo dorado", altEn: "Gift with a gold ribbon", position: "center" },
        { src: "/hero/globos.jpg", altEs: "Globos para una fiesta", altEn: "Party balloons", position: "center" },
        { src: "/hero/pastel.jpg", altEs: "Pastel artesanal de chocolate", altEn: "Handmade chocolate cake", position: "center" }
      ],
      stats: [
        { value: "500+", labelEs: "regalos entregados", labelEn: "gifts delivered" },
        { value: "4.9", labelEs: "valoración media", labelEn: "average rating" },
        { value: "15+", labelEs: "territorios", labelEn: "territories" }
      ]
    },
    position: 10
  },
  {
    pageKey: "home",
    sectionKey: "trust",
    settings: {
      items: [
        { textEs: "Regalos personalizados", textEn: "Personalised gifts" },
        { textEs: "Entrega por zona", textEn: "Delivery by area" },
        { textEs: "Pagos locales y manuales", textEn: "Local and manual payments" },
        { textEs: "Entrega programada", textEn: "Scheduled delivery" }
      ]
    },
    position: 20
  },
  {
    pageKey: "home",
    sectionKey: "cards",
    settings: {
      cards: [
        {
          titleEs: pair(ui.home.shopCardTitle).es,
          titleEn: pair(ui.home.shopCardTitle).en,
          textEs: pair(ui.home.shopCardText).es,
          textEn: pair(ui.home.shopCardText).en,
          href: "/catalogo",
          tone: "champagne",
          icon: "gift"
        },
        {
          titleEs: pair(ui.home.eventCardTitle).es,
          titleEn: pair(ui.home.eventCardTitle).en,
          textEs: pair(ui.home.eventCardText).es,
          textEn: pair(ui.home.eventCardText).en,
          href: "/solicitar-evento",
          tone: "ink",
          icon: "sparkles"
        }
      ]
    },
    position: 30
  },
  {
    pageKey: "home",
    sectionKey: "zone",
    titleEs: pair(ui.home.zoneTitle).es,
    titleEn: pair(ui.home.zoneTitle).en,
    textEs: pair(ui.home.zoneText).es,
    textEn: pair(ui.home.zoneText).en,
    ctaLabelEs: pair(ui.common.viewAll).es,
    ctaLabelEn: pair(ui.common.viewAll).en,
    ctaHref: "/catalogo",
    position: 40
  },
  {
    pageKey: "home",
    sectionKey: "occasions",
    eyebrowEs: "Por ocasión",
    eyebrowEn: "By occasion",
    titleEs: pair(ui.home.occasionsTitle).es,
    titleEn: pair(ui.home.occasionsTitle).en,
    textEs: pair(ui.home.occasionsText).es,
    textEn: pair(ui.home.occasionsText).en,
    position: 50
  },
  {
    pageKey: "home",
    sectionKey: "featured",
    eyebrowEs: "Tienda",
    eyebrowEn: "Shop",
    titleEs: pair(ui.home.featuredTitle).es,
    titleEn: pair(ui.home.featuredTitle).en,
    textEs: pair(ui.home.featuredText).es,
    textEn: pair(ui.home.featuredText).en,
    ctaLabelEs: pair(ui.common.viewAll).es,
    ctaLabelEn: pair(ui.common.viewAll).en,
    ctaHref: "/catalogo",
    settings: { limit: 8 },
    position: 60
  },
  {
    pageKey: "home",
    sectionKey: "combos",
    eyebrowEs: "Combos",
    eyebrowEn: "Gift sets",
    titleEs: pair(ui.home.combosTitle).es,
    titleEn: pair(ui.home.combosTitle).en,
    textEs: pair(ui.home.combosText).es,
    textEn: pair(ui.home.combosText).en,
    ctaLabelEs: pair(ui.common.viewAll).es,
    ctaLabelEn: pair(ui.common.viewAll).en,
    ctaHref: "/combos",
    settings: { limit: 3 },
    position: 70
  },
  {
    pageKey: "home",
    sectionKey: "services",
    eyebrowEs: "Eventos",
    eyebrowEn: "Events",
    titleEs: pair(ui.home.servicesTitle).es,
    titleEn: pair(ui.home.servicesTitle).en,
    textEs: pair(ui.home.servicesText).es,
    textEn: pair(ui.home.servicesText).en,
    ctaLabelEs: pair(ui.common.viewAll).es,
    ctaLabelEn: pair(ui.common.viewAll).en,
    ctaHref: "/servicios",
    settings: { limit: 3 },
    position: 80
  },
  {
    pageKey: "home",
    sectionKey: "portfolio",
    eyebrowEs: "Portafolio",
    eyebrowEn: "Portfolio",
    titleEs: pair(ui.home.portfolioTitle).es,
    titleEn: pair(ui.home.portfolioTitle).en,
    textEs: pair(ui.home.portfolioText).es,
    textEn: pair(ui.home.portfolioText).en,
    ctaLabelEs: pair(ui.common.viewAll).es,
    ctaLabelEn: pair(ui.common.viewAll).en,
    ctaHref: "/portafolio",
    settings: { limit: 4 },
    position: 90
  },
  {
    pageKey: "home",
    sectionKey: "giftfinder",
    eyebrowEs: pair(ui.nav.giftFinder).es,
    eyebrowEn: pair(ui.nav.giftFinder).en,
    titleEs: pair(ui.home.giftFinderTitle).es,
    titleEn: pair(ui.home.giftFinderTitle).en,
    textEs: pair(ui.home.giftFinderText).es,
    textEn: pair(ui.home.giftFinderText).en,
    ctaLabelEs: pair(ui.home.giftFinderCta).es,
    ctaLabelEn: pair(ui.home.giftFinderCta).en,
    ctaHref: "/regalo-ideal",
    position: 100
  },
  {
    pageKey: "home",
    sectionKey: "process",
    eyebrowEs: "Nuestro proceso",
    eyebrowEn: "Our process",
    titleEs: pair(ui.home.processTitle).es,
    titleEn: pair(ui.home.processTitle).en,
    settings: {
      steps: [
        { es: pair(ui.process.steps[0]).es, en: pair(ui.process.steps[0]).en },
        { es: pair(ui.process.steps[1]).es, en: pair(ui.process.steps[1]).en },
        { es: pair(ui.process.steps[2]).es, en: pair(ui.process.steps[2]).en },
        { es: pair(ui.process.steps[3]).es, en: pair(ui.process.steps[3]).en },
        { es: pair(ui.process.steps[4]).es, en: pair(ui.process.steps[4]).en }
      ]
    },
    position: 110
  },
  {
    pageKey: "home",
    sectionKey: "testimonials",
    eyebrowEs: "Testimonios",
    eyebrowEn: "Reviews",
    titleEs: pair(ui.home.testimonialsTitle).es,
    titleEn: pair(ui.home.testimonialsTitle).en,
    settings: { source: "google", limit: 3, showGoogleBadge: true },
    position: 120
  },
  {
    pageKey: "home",
    sectionKey: "blog",
    eyebrowEs: "Blog",
    eyebrowEn: "Blog",
    titleEs: "Ideas para regalar y decorar",
    titleEn: "Gift and decor ideas",
    textEs: "Consejos, tendencias y novedades de Yahi@rte.",
    textEn: "Tips, trends and news from Yahi@rte.",
    ctaLabelEs: pair(ui.common.viewAll).es,
    ctaLabelEn: pair(ui.common.viewAll).en,
    ctaHref: "/blog",
    settings: { limit: 3 },
    position: 130
  },
  {
    pageKey: "home",
    sectionKey: "cta",
    titleEs: pair(ui.common.requestEvent).es,
    titleEn: pair(ui.common.requestEvent).en,
    textEs: pair(ui.services.howText).es,
    textEn: pair(ui.services.howText).en,
    ctaLabelEs: pair(ui.common.requestEvent).es,
    ctaLabelEn: pair(ui.common.requestEvent).en,
    ctaHref: "/solicitar-evento",
    settings: {
      secondaryCtaLabelEs: pair(ui.nav.contact).es,
      secondaryCtaLabelEn: pair(ui.nav.contact).en,
      secondaryCtaHref: "/contacto"
    },
    position: 140
  },
  {
    pageKey: "combos",
    sectionKey: "page",
    titleEs: "Combos",
    titleEn: "Combos",
    position: 0
  },
  {
    pageKey: "combos",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.combos).es,
    eyebrowEn: pair(ui.nav.combos).en,
    titleEs: pair(ui.combos.title).es,
    titleEn: pair(ui.combos.title).en,
    textEs: pair(ui.combos.subtitle).es,
    textEn: pair(ui.combos.subtitle).en,
    position: 10
  },
  {
    pageKey: "combos",
    sectionKey: "list",
    titleEs: "Nuestros combos",
    titleEn: "Our gift sets",
    position: 20
  },
  {
    pageKey: "combos",
    sectionKey: "cta",
    eyebrowEs: "Hablemos de tu combo",
    eyebrowEn: "Let's talk about your gift set",
    titleEs: pair(ui.combos.buildTitle).es,
    titleEn: pair(ui.combos.buildTitle).en,
    textEs: pair(ui.combos.buildText).es,
    textEn: pair(ui.combos.buildText).en,
    ctaLabelEs: pair(ui.combos.buildTitle).es,
    ctaLabelEn: pair(ui.combos.buildTitle).en,
    ctaHref: "/arma-tu-regalo",
    position: 90
  },
  {
    pageKey: "services",
    sectionKey: "page",
    titleEs: "Servicios",
    titleEn: "Services",
    position: 0
  },
  {
    pageKey: "services",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.services).es,
    eyebrowEn: pair(ui.nav.services).en,
    titleEs: pair(ui.services.title).es,
    titleEn: pair(ui.services.title).en,
    textEs: pair(ui.services.subtitle).es,
    textEn: pair(ui.services.subtitle).en,
    position: 10
  },
  {
    pageKey: "services",
    sectionKey: "list",
    titleEs: "Servicios",
    titleEn: "Services",
    position: 20
  },
  {
    pageKey: "services",
    sectionKey: "steps",
    eyebrowEs: "Cómo trabajamos",
    eyebrowEn: "How we work",
    titleEs: "Tu evento, paso a paso",
    titleEn: "Your event, step by step",
    settings: {
      steps: [
        { es: "Cuéntanos tu idea", en: "Tell us your idea", textEs: "Comparte fecha, lugar, invitados y el estilo que imaginas.", textEn: "Share the date, place, guests and the style you imagine." },
        { es: "Diseñamos la propuesta", en: "We design the proposal", textEs: "Creamos una propuesta visual y un presupuesto claro, sin sorpresas.", textEn: "We create a visual proposal and a clear quote, with no surprises." },
        { es: "Montamos tu evento", en: "We set up your event", textEs: "Nuestro equipo coordina y monta cada detalle el día señalado.", textEn: "Our team coordinates and sets up every detail on the day." }
      ]
    },
    position: 30
  },
  {
    pageKey: "services",
    sectionKey: "cta",
    titleEs: pair(ui.common.requestEvent).es,
    titleEn: pair(ui.common.requestEvent).en,
    textEs: pair(ui.services.howText).es,
    textEn: pair(ui.services.howText).en,
    ctaLabelEs: pair(ui.services.requestQuote).es,
    ctaLabelEn: pair(ui.services.requestQuote).en,
    ctaHref: "/solicitar-evento",
    position: 90
  },
  {
    pageKey: "portfolio",
    sectionKey: "page",
    titleEs: "Portafolio",
    titleEn: "Portafolio",
    position: 0
  },
  {
    pageKey: "portfolio",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.portfolio).es,
    eyebrowEn: pair(ui.nav.portfolio).en,
    titleEs: pair(ui.portfolio.title).es,
    titleEn: pair(ui.portfolio.title).en,
    textEs: pair(ui.portfolio.subtitle).es,
    textEn: pair(ui.portfolio.subtitle).en,
    position: 10
  },
  {
    pageKey: "portfolio",
    sectionKey: "list",
    titleEs: "Trabajos realizados",
    titleEn: "Selected work",
    position: 20
  },
  {
    pageKey: "portfolio",
    sectionKey: "cta",
    eyebrowEs: "Tu evento, tu historia",
    eyebrowEn: "Your event, your story",
    titleEs: "¿Imaginas tu celebración con nuestro sello?",
    titleEn: "Can you picture your celebration with our signature?",
    textEs: "Cuéntanos qué tienes en mente y diseñamos una propuesta a tu medida.",
    textEn: "Tell us what you have in mind and we will design a proposal made for you.",
    ctaLabelEs: pair(ui.nav.event).es,
    ctaLabelEn: pair(ui.nav.event).en,
    ctaHref: "/solicitar-evento",
    position: 90
  },
  {
    pageKey: "blog",
    sectionKey: "page",
    titleEs: "Blog",
    titleEn: "Blog",
    position: 0
  },
  {
    pageKey: "blog",
    sectionKey: "hero",
    eyebrowEs: "Blog",
    eyebrowEn: "Blog",
    titleEs: "Ideas, guías y novedades",
    titleEn: "Ideas, guides and news",
    textEs: "Inspiración para regalar, decorar y celebrar mejor.",
    textEn: "Inspiration to gift, decorate and celebrate better.",
    position: 10
  },
  {
    pageKey: "blog",
    sectionKey: "list",
    titleEs: "Últimos artículos",
    titleEn: "Latest posts",
    position: 20
  },
  {
    pageKey: "blog",
    sectionKey: "cta",
    eyebrowEs: "Del blog a tu mesa",
    eyebrowEn: "From the blog to your table",
    titleEs: "¿Buscas un detalle para hoy?",
    titleEn: "Looking for a detail for today?",
    textEs: "Explora el catálogo o deja que te ayudemos a encontrar el regalo perfecto.",
    textEn: "Browse the catalogue or let us help you find the perfect gift.",
    ctaLabelEs: pair(ui.nav.catalog).es,
    ctaLabelEn: pair(ui.nav.catalog).en,
    ctaHref: "/catalogo",
    position: 90
  }
];

export const sectionCatalog: Record<ContentPageKey, { key: string; labelEs: string; labelEn: string }[]> = {
  home: [
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "trust", labelEs: "Franja de ventajas", labelEn: "Benefits strip" },
    { key: "cards", labelEs: "Tarjetas grandes", labelEn: "Large cards" },
    { key: "zone", labelEs: "Zona de entrega", labelEn: "Delivery area" },
    { key: "occasions", labelEs: "Ocasiones", labelEn: "Occasions" },
    { key: "featured", labelEs: "Productos destacados", labelEn: "Featured products" },
    { key: "combos", labelEs: "Combos", labelEn: "Gift sets" },
    { key: "services", labelEs: "Servicios", labelEn: "Services" },
    { key: "portfolio", labelEs: "Portafolio", labelEn: "Portfolio" },
    { key: "giftfinder", labelEs: "Buscador de regalo", labelEn: "Gift finder" },
    { key: "process", labelEs: "Proceso", labelEn: "Process" },
    { key: "testimonials", labelEs: "Testimonios", labelEn: "Reviews" },
    { key: "blog", labelEs: "Blog", labelEn: "Blog" },
    { key: "cta", labelEs: "Llamada final", labelEn: "Final call to action" }
  ],
  combos: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada y niveles", labelEn: "Hero and tiers" },
    { key: "list", labelEs: "Listado de combos", labelEn: "Gift set list" },
    { key: "cta", labelEs: "Llamada final", labelEn: "Final call to action" }
  ],
  services: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "list", labelEs: "Listado de servicios", labelEn: "Service list" },
    { key: "steps", labelEs: "Pasos del proceso", labelEn: "Process steps" },
    { key: "cta", labelEs: "Llamada final", labelEn: "Final call to action" }
  ],
  portfolio: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "list", labelEs: "Galería de trabajos", labelEn: "Portfolio grid" },
    { key: "cta", labelEs: "Llamada final", labelEn: "Final call to action" }
  ],
  blog: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "list", labelEs: "Listado de artículos", labelEn: "Post list" },
    { key: "cta", labelEs: "Llamada final", labelEn: "Final call to action" }
  ]
};

export const contentPageLabel = (key: string, locale: "es" | "en") =>
  contentPages.find((page) => page.key === key)?.[locale === "es" ? "labelEs" : "labelEn"] ?? key;

export const sectionLabel = (pageKey: string, sectionKey: string, locale: "es" | "en") =>
  sectionCatalog[pageKey as ContentPageKey]?.find((section) => section.key === sectionKey)?.[locale === "es" ? "labelEs" : "labelEn"] ?? sectionKey;

export const pagePath = (pageKey: ContentPageKey) => (pageKey === "home" ? "/" : `/${pageKey}`);

export const googleReviewsSettingKey = "google_reviews";

export type GoogleReviewsConfig = {
  enabled: boolean;
  placeId: string;
  apiKey: string;
  maxReviews: number;
  minRating: number;
};

export const defaultGoogleReviewsConfig: GoogleReviewsConfig = {
  enabled: false,
  placeId: process.env.GOOGLE_PLACE_ID ?? "",
  apiKey: process.env.GOOGLE_PLACES_API_KEY ?? "",
  maxReviews: 6,
  minRating: 4
};
