import { ui } from "./i18n";
import { faqs, products } from "@/data";
import { site } from "./site";

export const contentPages = [
  { key: "home", labelEs: "Página de inicio", labelEn: "Home page" },
  { key: "catalog", labelEs: "Catálogo", labelEn: "Catalogue" },
  { key: "combos", labelEs: "Combos", labelEn: "Gift sets" },
  { key: "services", labelEs: "Servicios", labelEn: "Services" },
  { key: "portfolio", labelEs: "Portafolio", labelEn: "Portfolio" },
  { key: "blog", labelEs: "Blog", labelEn: "Blog" },
  { key: "contact", labelEs: "Contacto", labelEn: "Contact" },
  { key: "about", labelEs: "Sobre Yahi@rte", labelEn: "About Yahi@rte" },
  { key: "faq", labelEs: "Preguntas frecuentes", labelEn: "FAQ" },
  { key: "offers", labelEs: "Ofertas", labelEn: "Offers" },
  { key: "giftfinder", labelEs: "Regalo ideal", labelEn: "Gift finder" },
  { key: "event", labelEs: "Solicitar evento", labelEn: "Plan an event" },
  { key: "build-gift", labelEs: "Arma tu regalo", labelEn: "Build a gift" }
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
      badgeEs: "Hecho a mano",
      badgeEn: "Handmade",
      slides: [
        { src: "/hero/flores.jpg", altEs: "Ramo de flores artesanal", altEn: "Handmade flower bouquet", position: "center 45%" },
        { src: "/hero/mesa.jpg", altEs: "Mesa decorada para una celebración", altEn: "Table set for a celebration", position: "center" },
        { src: "/hero/regalos.jpg", altEs: "Regalo con lazo dorado", altEn: "Gift with a gold ribbon", position: "center" },
        { src: "/hero/globos.jpg", altEs: "Globos para una fiesta", altEn: "Party balloons", position: "center" },
        { src: "/hero/pastel.jpg", altEs: "Pastel artesanal de chocolate", altEn: "Handmade chocolate cake", position: "center" }
      ],
      stats: [
        { value: "1–3", labelEs: "días de preparación", labelEn: "preparation days" },
        { value: "Artemisa", labelEs: "envío y recogida", labelEn: "delivery and pickup" }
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
    sectionKey: "about",
    eyebrowEs: pair(ui.nav.about).es,
    eyebrowEn: pair(ui.nav.about).en,
    titleEs: "Hecho a mano, pensado para ti",
    titleEn: "Made by hand, made for you",
    textEs: pair(ui.about.story).es,
    textEn: pair(ui.about.story).en,
    ctaLabelEs: "Conoce nuestra historia",
    ctaLabelEn: "Meet our story",
    ctaHref: "/sobre",
    settings: { stat: "Artemisa", statLabelEs: "envío y recogida", statLabelEn: "delivery and pickup" },
    position: 135
  },
  {
    pageKey: "home",
    sectionKey: "event",
    eyebrowEs: "Eventos y decoración",
    eyebrowEn: "Events and decor",
    titleEs: "Diseñamos el ambiente de tu celebración",
    titleEn: "We design the atmosphere of your celebration",
    textEs: "Cuéntanos la fecha, el lugar y lo que imaginas. Te proponemos una decoración coherente, cálida y a tu medida.",
    textEn: "Tell us the date, the place and what you imagine. We will propose a coherent, warm decor that feels like you.",
    position: 145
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
    pageKey: "catalog",
    sectionKey: "page",
    titleEs: "Catálogo",
    titleEn: "Catalogue",
    position: 0
  },
  {
    pageKey: "catalog",
    sectionKey: "hero",
    eyebrowEs: pair(ui.catalog.title).es,
    eyebrowEn: pair(ui.catalog.title).en,
    titleEs: pair(ui.catalog.title).es,
    titleEn: pair(ui.catalog.title).en,
    textEs: pair(ui.catalog.subtitle).es,
    textEn: pair(ui.catalog.subtitle).en,
    imageUrl: "/images/pages/catalogo.webp",
    position: 10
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
  },
  {
    pageKey: "contact",
    sectionKey: "page",
    titleEs: "Contacto",
    titleEn: "Contact",
    position: 0
  },
  {
    pageKey: "contact",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.contact).es,
    eyebrowEn: pair(ui.nav.contact).en,
    titleEs: pair(ui.contact.title).es,
    titleEn: pair(ui.contact.title).en,
    textEs: pair(ui.contact.subtitle).es,
    textEn: pair(ui.contact.subtitle).en,
    settings: { badgeEs: "Respuesta en 24 h", badgeEn: "Reply within 24 h", stat: "24 h", statLabelEs: "tiempo de respuesta", statLabelEn: "response time" },
    position: 10
  },
  {
    pageKey: "contact",
    sectionKey: "info",
    titleEs: "Datos de contacto",
    titleEn: "Contact details",
    textEs: "Estamos para ayudarte por WhatsApp, correo o en el local.",
    textEn: "We are here to help by WhatsApp, email or at the studio.",
    settings: {
      whatsapp: site.whatsapp,
      email: site.email,
      address: site.address,
      hoursEs: site.hours.es,
      hoursEn: site.hours.en,
      mapUrl: "https://www.openstreetmap.org/export/embed.html?bbox=-82.45%2C23.08%2C-82.30%2C23.17&layer=mapnik"
    },
    position: 20
  },
  {
    pageKey: "contact",
    sectionKey: "form",
    titleEs: "Escríbenos",
    titleEn: "Write to us",
    textEs: "Cuéntanos qué necesitas y te respondemos en menos de 24 horas laborables.",
    textEn: "Tell us what you need and we will reply within 24 business hours.",
    position: 30
  },
  {
    pageKey: "contact",
    sectionKey: "cta",
    titleEs: "¿Prefieres WhatsApp?",
    titleEn: "Prefer WhatsApp?",
    textEs: "Escríbenos directamente y te ayudamos a elegir el detalle perfecto.",
    textEn: "Message us directly and we will help you choose the perfect detail.",
    ctaLabelEs: "Abrir WhatsApp",
    ctaLabelEn: "Open WhatsApp",
    ctaHref: `https://wa.me/${site.whatsapp}`,
    position: 90
  },
  {
    pageKey: "about",
    sectionKey: "page",
    titleEs: "Sobre Yahi@rte",
    titleEn: "About Yahi@rte",
    position: 0
  },
  {
    pageKey: "about",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.about).es,
    eyebrowEn: pair(ui.nav.about).en,
    titleEs: pair(ui.about.title).es,
    titleEn: pair(ui.about.title).en,
    textEs: pair(ui.about.subtitle).es,
    textEn: pair(ui.about.subtitle).en,
    settings: { badgeEs: "Hecho a mano", badgeEn: "Handmade", stat: "500+", statLabelEs: "regalos entregados", statLabelEn: "gifts delivered" },
    position: 10
  },
  {
    pageKey: "about",
    sectionKey: "story",
    titleEs: pair(ui.about.storyTitle).es,
    titleEn: pair(ui.about.storyTitle).en,
    textEs: pair(ui.about.story).es,
    textEn: pair(ui.about.story).en,
    settings: {
      team: [
        { titleEs: pair(ui.about.teamTitle).es, titleEn: pair(ui.about.teamTitle).en, textEs: pair(ui.about.teamText).es, textEn: pair(ui.about.teamText).en },
        { titleEs: pair(ui.about.zoneTitle).es, titleEn: pair(ui.about.zoneTitle).en, textEs: pair(ui.about.zoneText).es, textEn: pair(ui.about.zoneText).en },
        { titleEs: "Materiales con cuidado", titleEn: "Careful materials", textEs: "Elegimos flores de temporada y proveedores locales siempre que es posible.", textEn: "We choose seasonal flowers and local suppliers whenever possible." }
      ],
      stats: [
        { value: "500+", labelEs: "regalos entregados", labelEn: "gifts delivered" },
        { value: "Artemisa", labelEs: "envío y recogida", labelEn: "delivery and pickup" },
        { value: "4.9", labelEs: "valoración media", labelEn: "average rating" }
      ]
    },
    position: 20
  },
  {
    pageKey: "about",
    sectionKey: "values",
    titleEs: pair(ui.about.valuesTitle).es,
    titleEn: pair(ui.about.valuesTitle).en,
    settings: { items: ui.about.values.map((value) => ({ titleEs: value.title.es, titleEn: value.title.en, textEs: value.text.es, textEn: value.text.en })) },
    position: 30
  },
  {
    pageKey: "about",
    sectionKey: "cta",
    titleEs: "Cada detalle cuenta una historia",
    titleEn: "Every detail tells a story",
    textEs: "Escríbenos y cuéntanos qué quieres celebrar. Nos encantará ayudarte.",
    textEn: "Write to us and tell us what you want to celebrate. We would love to help.",
    ctaLabelEs: pair(ui.nav.contact).es,
    ctaLabelEn: pair(ui.nav.contact).en,
    ctaHref: "/contacto",
    position: 90
  },
  {
    pageKey: "faq",
    sectionKey: "page",
    titleEs: "Preguntas frecuentes",
    titleEn: "Frequently asked questions",
    position: 0
  },
  {
    pageKey: "faq",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.faq).es,
    eyebrowEn: pair(ui.nav.faq).en,
    titleEs: pair(ui.faq.title).es,
    titleEn: pair(ui.faq.title).en,
    textEs: pair(ui.faq.subtitle).es,
    textEn: pair(ui.faq.subtitle).en,
    settings: { badgeEs: "Respuestas claras", badgeEn: "Clear answers", stat: String(faqs.length), statLabelEs: "preguntas", statLabelEn: "questions" },
    position: 10
  },
  {
    pageKey: "faq",
    sectionKey: "list",
    titleEs: "Preguntas y respuestas",
    titleEn: "Questions and answers",
    settings: { items: faqs.map((item) => ({ qEs: item.q.es, qEn: item.q.en, aEs: item.a.es, aEn: item.a.en })) },
    position: 20
  },
  {
    pageKey: "offers",
    sectionKey: "page",
    titleEs: "Ofertas",
    titleEn: "Offers",
    position: 0
  },
  {
    pageKey: "offers",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.offers).es,
    eyebrowEn: pair(ui.nav.offers).en,
    titleEs: pair(ui.nav.offers).es,
    titleEn: pair(ui.nav.offers).en,
    textEs: "Precios especiales por tiempo limitado.",
    textEn: "Special prices for a limited time.",
    settings: { badgeEs: "Ofertas activas", badgeEn: "Active offers", statLabelEs: "productos", statLabelEn: "products" },
    position: 10
  },
  {
    pageKey: "offers",
    sectionKey: "cta",
    titleEs: "Encuentra el regalo ideal sin complicarte",
    titleEn: "Find the ideal gift without the fuss",
    textEs: "Responde cuatro preguntas y te mostramos opciones dentro de tu presupuesto.",
    textEn: "Answer four questions and we will show options within your budget.",
    ctaLabelEs: pair(ui.nav.giftFinder).es,
    ctaLabelEn: pair(ui.nav.giftFinder).en,
    ctaHref: "/regalo-ideal",
    position: 90
  },
  {
    pageKey: "giftfinder",
    sectionKey: "page",
    titleEs: "Regalo ideal",
    titleEn: "Gift finder",
    position: 0
  },
  {
    pageKey: "giftfinder",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.giftFinder).es,
    eyebrowEn: pair(ui.nav.giftFinder).en,
    titleEs: pair(ui.giftFinder.title).es,
    titleEn: pair(ui.giftFinder.title).en,
    textEs: pair(ui.giftFinder.subtitle).es,
    textEn: pair(ui.giftFinder.subtitle).en,
    settings: { badgeEs: "Cuatro preguntas", badgeEn: "Four questions", stat: "4", statLabelEs: "pasos", statLabelEn: "steps" },
    position: 10
  },
  {
    pageKey: "event",
    sectionKey: "page",
    titleEs: "Solicitar evento",
    titleEn: "Plan an event",
    position: 0
  },
  {
    pageKey: "event",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.event).es,
    eyebrowEn: pair(ui.nav.event).en,
    titleEs: pair(ui.event.title).es,
    titleEn: pair(ui.event.title).en,
    textEs: pair(ui.event.subtitle).es,
    textEn: pair(ui.event.subtitle).en,
    settings: { badgeEs: "Propuesta a medida", badgeEn: "Tailored proposal", stat: "24 h", statLabelEs: "para responderte", statLabelEn: "to reply" },
    position: 10
  },
  {
    pageKey: "build-gift",
    sectionKey: "page",
    titleEs: "Arma tu regalo",
    titleEn: "Build your gift",
    position: 0
  },
  {
    pageKey: "build-gift",
    sectionKey: "hero",
    eyebrowEs: pair(ui.nav.buildCombo).es,
    eyebrowEn: pair(ui.nav.buildCombo).en,
    titleEs: pair(ui.combos.buildTitle).es,
    titleEn: pair(ui.combos.buildTitle).en,
    textEs: pair(ui.combos.buildText).es,
    textEn: pair(ui.combos.buildText).en,
    settings: { badgeEs: "A tu medida", badgeEn: "Made for you", stat: "3", statLabelEs: "bases para elegir", statLabelEn: "bases to choose" },
    position: 10
  },
  {
    pageKey: "build-gift",
    sectionKey: "builder",
    titleEs: "Arma tu combinación",
    titleEn: "Build your combination",
    textEs: "Elige una base y añade los detalles que quieras. El precio se actualiza al instante.",
    textEn: "Choose a base and add the details you want. The price updates instantly.",
    settings: {
      bases: [
        { id: "box", nameEs: "Caja clásica", nameEn: "Classic box", price: 12, visible: true },
        { id: "basket", nameEs: "Cesta de mimbre", nameEn: "Wicker basket", price: 18, visible: true },
        { id: "premium", nameEs: "Box premium", nameEn: "Premium box", price: 25, visible: true }
      ],
      extras: products.map((product) => ({
        id: product.id,
        nameEs: product.name.es,
        nameEn: product.name.en,
        price: product.price,
        visible: true
      }))
    },
    position: 20
  }
];

const pageHeroImages: Partial<Record<ContentPageKey, string>> = {
  catalog: "/images/pages/catalogo.webp",
  combos: "/images/pages/combos.webp",
  services: "/images/pages/servicios.webp",
  portfolio: "/images/pages/portafolio.webp",
  blog: "/images/pages/blog.webp",
  about: "/images/pages/sobre.webp",
  contact: "/images/pages/contacto.webp"
};

for (const section of defaultSections) {
  if (section.sectionKey === "hero" && pageHeroImages[section.pageKey] && !section.imageUrl) {
    section.imageUrl = pageHeroImages[section.pageKey];
  }
  if (section.pageKey === "home" && section.sectionKey === "cards") {
    const cards = (section.settings?.cards ?? []) as Array<{ imageUrl?: string }>;
    cards[0] = { ...cards[0], imageUrl: cards[0]?.imageUrl || "/images/pages/catalogo.webp" };
    cards[1] = { ...cards[1], imageUrl: cards[1]?.imageUrl || "/images/pages/servicios.webp" };
    section.settings = { ...section.settings, cards };
  }
}

export const sectionCatalog: Record<ContentPageKey, { key: string; labelEs: string; labelEn: string }[]> = {
  catalog: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada y buscador", labelEn: "Hero and search" }
  ],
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
    { key: "about", labelEs: "Sobre nosotros", labelEn: "About us" },
    { key: "event", labelEs: "Formulario de evento", labelEn: "Event form" },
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
  ],
  contact: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "info", labelEs: "Datos de contacto", labelEn: "Contact details" },
    { key: "form", labelEs: "Formulario", labelEn: "Form" },
    { key: "cta", labelEs: "Llamada final", labelEn: "Final call to action" }
  ],
  about: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "story", labelEs: "Nuestra historia", labelEn: "Our story" },
    { key: "values", labelEs: "Valores", labelEn: "Values" },
    { key: "cta", labelEs: "Llamada final", labelEn: "Final call to action" }
  ],
  faq: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "list", labelEs: "Preguntas y respuestas", labelEn: "Questions and answers" }
  ],
  offers: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "cta", labelEs: "Llamada final", labelEn: "Final call to action" }
  ],
  giftfinder: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" }
  ],
  event: [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" }
  ],
  "build-gift": [
    { key: "page", labelEs: "Página activa", labelEn: "Page enabled" },
    { key: "hero", labelEs: "Portada", labelEn: "Hero" },
    { key: "builder", labelEs: "Constructor de regalo", labelEn: "Gift builder" }
  ]
};

export const contentPageLabel = (key: string, locale: "es" | "en") =>
  contentPages.find((page) => page.key === key)?.[locale === "es" ? "labelEs" : "labelEn"] ?? key;

export const sectionLabel = (pageKey: string, sectionKey: string, locale: "es" | "en") =>
  sectionCatalog[pageKey as ContentPageKey]?.find((section) => section.key === sectionKey)?.[locale === "es" ? "labelEs" : "labelEn"] ?? sectionKey;

const pageRoutes: Record<ContentPageKey, string> = {
  home: "/",
  catalog: "/catalogo",
  combos: "/combos",
  services: "/servicios",
  portfolio: "/portafolio",
  blog: "/blog",
  contact: "/contacto",
  about: "/sobre",
  faq: "/faq",
  offers: "/ofertas",
  giftfinder: "/regalo-ideal",
  event: "/solicitar-evento",
  "build-gift": "/arma-tu-regalo"
};

export const pagePath = (pageKey: ContentPageKey) => pageRoutes[pageKey] ?? `/${pageKey}`;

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
