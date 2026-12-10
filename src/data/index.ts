import type { LText } from "@/lib/i18n";

export type Tone = "champagne" | "rose" | "sage" | "sand" | "ink" | "blush";
export type IconName =
  | "flower" | "gift" | "cake" | "heart" | "sparkles" | "wine" | "coffee"
  | "balloon" | "frame" | "gem" | "baby" | "briefcase" | "candle" | "teddy"
  | "basket" | "card" | "crown" | "ring";

export type Product = {
  id: string;
  slug: string;
  code: string;
  name: LText;
  short: LText;
  description: LText;
  price: number;
  compareAt?: number;
  stock: number;
  category: string;
  occasions: string[];
  recipients: string[];
  tags: string[];
  rating: number;
  reviews: number;
  icon: IconName;
  tone: Tone;
  prepDays: number;
  measures: LText;
  contents: LText;
  createdAt: string;
  personalization?: string[];
  imageUrl?: string;
  images?: { url: string; alt?: string | null }[];
  videoUrl?: string | null;
};

export type Combo = {
  id: string;
  slug: string;
  name: LText;
  description: LText;
  items: LText[];
  occasions: string[];
  icon: IconName;
  tone: Tone;
  stock: number;
  prices: { essential: number; special: number; premium: number };
  imageUrl?: string | null;
};

export type Service = {
  slug: string;
  name: LText;
  short: LText;
  description: LText;
  includes: LText[];
  icon: IconName;
  tone: Tone;
  priceFrom: number;
  imageUrl?: string | null;
};

export type PortfolioItem = {
  id: string;
  title: LText;
  type: string;
  style: string;
  color: string;
  icon: IconName;
  tone: Tone;
  imageUrl?: string | null;
};

export type Testimonial = { id: string; name: string; event: LText; quote: LText; rating: number };
export type Faq = { q: LText; a: LText };
export type Policy = { slug: string; title: LText; updated: string; sections: { h: LText; p: LText }[] };
export type Guide = { slug: string; title: LText; excerpt: LText; date: string; sections: { h: LText; p: LText }[] };

export const categories: { slug: string; name: LText; icon: IconName; tone: Tone }[] = [
  { slug: "flores", name: { es: "Flores", en: "Flowers" }, icon: "flower", tone: "rose" },
  { slug: "chocolates", name: { es: "Chocolates", en: "Chocolates" }, icon: "gift", tone: "sand" },
  { slug: "peluches", name: { es: "Peluches", en: "Plush toys" }, icon: "teddy", tone: "blush" },
  { slug: "cestas", name: { es: "Cestas y boxes", en: "Hampers & boxes" }, icon: "basket", tone: "champagne" },
  { slug: "globos", name: { es: "Globos", en: "Balloons" }, icon: "balloon", tone: "sage" },
  { slug: "velas", name: { es: "Velas y aromas", en: "Candles & scents" }, icon: "candle", tone: "sand" },
  { slug: "tarjetas", name: { es: "Tarjetas y detalles", en: "Cards & details" }, icon: "card", tone: "blush" },
  { slug: "decoracion", name: { es: "Decoración", en: "Decor" }, icon: "sparkles", tone: "champagne" }
];

export const occasions: { slug: string; name: LText; icon: IconName }[] = [
  { slug: "cumpleanos", name: { es: "Cumpleaños", en: "Birthdays" }, icon: "cake" },
  { slug: "aniversario", name: { es: "Aniversario", en: "Anniversary" }, icon: "heart" },
  { slug: "san-valentin", name: { es: "San Valentín", en: "Valentine's Day" }, icon: "heart" },
  { slug: "dia-de-las-madres", name: { es: "Día de las Madres", en: "Mother's Day" }, icon: "flower" },
  { slug: "dia-de-los-padres", name: { es: "Día de los Padres", en: "Father's Day" }, icon: "briefcase" },
  { slug: "graduacion", name: { es: "Graduación", en: "Graduation" }, icon: "crown" },
  { slug: "bautizo", name: { es: "Bautizo", en: "Christening" }, icon: "baby" },
  { slug: "navidad", name: { es: "Navidad y fin de año", en: "Christmas & New Year" }, icon: "sparkles" },
  { slug: "empresarial", name: { es: "Empresarial", en: "Corporate" }, icon: "briefcase" }
];

export const recipients: { slug: string; name: LText }[] = [
  { slug: "ella", name: { es: "Ella", en: "Her" } },
  { slug: "el", name: { es: "Él", en: "Him" } },
  { slug: "pareja", name: { es: "Pareja", en: "Couple" } },
  { slug: "mama", name: { es: "Mamá", en: "Mum" } },
  { slug: "papa", name: { es: "Papá", en: "Dad" } },
  { slug: "ninos", name: { es: "Niños", en: "Kids" } },
  { slug: "empresa", name: { es: "Empresa", en: "Company" } }
];

export const budgetTiers = [15, 30, 60];

export const products: Product[] = [
  {
    id: "p1", slug: "ramo-de-orquideas", code: "YA-001",
    name: { es: "Ramo de orquídeas", en: "Orchid bouquet" },
    short: { es: "Orquídeas phalaenopsis en ramo artesanal.", en: "Phalaenopsis orchids in a handmade bouquet." },
    description: { es: "Un ramo de orquídeas phalaenopsis envuelto a mano en papel coreano y cinta de raso. Elegante, duradero y perfecto para celebrar a alguien especial.", en: "A phalaenopsis orchid bouquet hand-wrapped in Korean paper and satin ribbon. Elegant, long-lasting and perfect to celebrate someone special." },
    price: 35, compareAt: 42, stock: 8, category: "flores",
    occasions: ["cumpleanos", "aniversario", "san-valentin", "dia-de-las-madres"],
    recipients: ["ella", "pareja", "mama"], tags: ["flores", "elegante", "orquidea"],
    rating: 4.9, reviews: 41, icon: "flower", tone: "rose", prepDays: 2,
    measures: { es: "Alto 45 cm x ancho 30 cm", en: "45 cm high x 30 cm wide" },
    contents: { es: "6 orquídeas, papel coreano, cinta de raso y tarjeta.", en: "6 orchids, Korean paper, satin ribbon and card." },
    createdAt: "2026-11-20", personalization: ["color", "message"]
  },
  {
    id: "p2", slug: "caja-de-chocolates", code: "YA-002",
    name: { es: "Caja de chocolates artesanales", en: "Handmade chocolate box" },
    short: { es: "Doce bombones surtidos en caja de regalo.", en: "Twelve assorted bonbons in a gift box." },
    description: { es: "Bombones de chocolate rellenos de praliné, caramelo y frutos secos. Presentados en una caja rígida con lazo de raso.", en: "Chocolate bonbons filled with praline, caramel and nuts. Presented in a rigid box with a satin bow." },
    price: 18, stock: 20, category: "chocolates",
    occasions: ["cumpleanos", "san-valentin", "dia-de-las-madres", "navidad"],
    recipients: ["ella", "el", "pareja", "mama", "papa"], tags: ["chocolate", "dulce"],
    rating: 4.8, reviews: 63, icon: "gift", tone: "sand", prepDays: 1,
    measures: { es: "Caja de 20 x 20 x 6 cm", en: "Box 20 x 20 x 6 cm" },
    contents: { es: "12 bombones surtidos, caja rígida y lazo.", en: "12 assorted bonbons, rigid box and ribbon." },
    createdAt: "2026-11-18", personalization: ["message"]
  },
  {
    id: "p3", slug: "oso-de-peluche", code: "YA-003",
    name: { es: "Oso de peluche mediano", en: "Medium teddy bear" },
    short: { es: "Peluche suave con lazo de raso.", en: "Soft plush with satin ribbon." },
    description: { es: "Un oso de peluche de felpa extra suave, abrazable y con lazo de raso. Un clásico que nunca falla.", en: "An extra-soft fleece teddy bear, huggable and with a satin ribbon. A classic that never fails." },
    price: 22, stock: 12, category: "peluches",
    occasions: ["cumpleanos", "san-valentin", "bautizo"],
    recipients: ["ella", "el", "ninos", "pareja"], tags: ["peluche", "ninos"],
    rating: 4.7, reviews: 28, icon: "teddy", tone: "blush", prepDays: 1,
    measures: { es: "Alto 35 cm", en: "35 cm high" },
    contents: { es: "1 peluche y lazo de raso.", en: "1 plush toy and satin ribbon." },
    createdAt: "2026-11-15", personalization: ["message"]
  },
  {
    id: "p4", slug: "set-de-globos", code: "YA-004",
    name: { es: "Set de globos «Feliz cumpleaños»", en: "“Happy birthday” balloon set" },
    short: { es: "Globos de helio en tonos champán y rosa.", en: "Helium balloons in champagne and pink." },
    description: { es: "Set de globos de helio con letras y confeti interior. Se entrega inflado y listo para sorprender.", en: "Helium balloon set with letters and confetti inside. Delivered inflated and ready to surprise." },
    price: 15, stock: 25, category: "globos",
    occasions: ["cumpleanos"],
    recipients: ["ninos", "ella", "el"], tags: ["globos", "fiesta"],
    rating: 4.6, reviews: 34, icon: "balloon", tone: "sage", prepDays: 1,
    measures: { es: "Set de 8 globos", en: "Set of 8 balloons" },
    contents: { es: "8 globos de helio, cinta y confeti.", en: "8 helium balloons, ribbon and confetti." },
    createdAt: "2026-11-12"
  },
  {
    id: "p5", slug: "cesta-de-desayuno", code: "YA-005",
    name: { es: "Cesta de desayuno sorpresa", en: "Surprise breakfast basket" },
    short: { es: "Desayuno completo para empezar el día especial.", en: "A full breakfast to start a special day." },
    description: { es: "Cesta con café, pan artesanal, mermelada, frutas de temporada y una tarjeta personalizada. Ideal para cumpleaños y aniversarios.", en: "Basket with coffee, artisan bread, jam, seasonal fruit and a personalised card. Ideal for birthdays and anniversaries." },
    price: 45, stock: 6, category: "cestas",
    occasions: ["cumpleanos", "aniversario", "dia-de-las-madres"],
    recipients: ["mama", "pareja", "ella"], tags: ["desayuno", "cesta"],
    rating: 4.9, reviews: 22, icon: "coffee", tone: "champagne", prepDays: 2,
    measures: { es: "Cesta de 35 x 25 cm", en: "Basket 35 x 25 cm" },
    contents: { es: "Café, pan, mermelada, fruta, taza y tarjeta.", en: "Coffee, bread, jam, fruit, mug and card." },
    createdAt: "2026-11-25", personalization: ["message"]
  },
  {
    id: "p6", slug: "vela-aromatica", code: "YA-006",
    name: { es: "Vela aromática de soya", en: "Soy scented candle" },
    short: { es: "Vela artesanal con aroma a vainilla y jazmín.", en: "Handmade candle scented with vanilla and jasmine." },
    description: { es: "Vela de cera de soya vertida a mano, con mecha de algodón y vaso reutilizable. Aroma suave de vainilla y jazmín.", en: "Hand-poured soy wax candle with cotton wick and reusable glass. Soft vanilla and jasmine scent." },
    price: 16, stock: 30, category: "velas",
    occasions: ["cumpleanos", "navidad"],
    recipients: ["ella", "mama"], tags: ["vela", "aroma"],
    rating: 4.8, reviews: 19, icon: "candle", tone: "sand", prepDays: 1,
    measures: { es: "Vaso de 8 cm x 9 cm", en: "Glass 8 cm x 9 cm" },
    contents: { es: "Vela de soya 200 g y vaso de vidrio.", en: "200 g soy candle and glass jar." },
    createdAt: "2026-11-10"
  },
  {
    id: "p7", slug: "tarjeta-personalizada", code: "YA-007",
    name: { es: "Tarjeta personalizada con foto", en: "Personalised photo card" },
    short: { es: "Tu foto y tu mensaje en una tarjeta de lujo.", en: "Your photo and message on a luxury card." },
    description: { es: "Tarjeta de cartulina texturizada con impresión de tu foto y dedicatoria. Se puede añadir sobre y sello de cera.", en: "Textured card printed with your photo and message. Optional envelope and wax seal." },
    price: 8, stock: 50, category: "tarjetas",
    occasions: ["cumpleanos", "aniversario", "san-valentin", "dia-de-las-madres", "dia-de-los-padres", "graduacion", "bautizo", "navidad", "empresarial"],
    recipients: ["ella", "el", "pareja", "mama", "papa", "ninos", "empresa"], tags: ["tarjeta", "personalizado"],
    rating: 4.9, reviews: 57, icon: "card", tone: "blush", prepDays: 1,
    measures: { es: "15 x 10 cm", en: "15 x 10 cm" },
    contents: { es: "Tarjeta, sobre y sello de cera.", en: "Card, envelope and wax seal." },
    createdAt: "2026-11-28", personalization: ["message", "photo"]
  },
  {
    id: "p8", slug: "centro-de-mesa-floral", code: "YA-008",
    name: { es: "Centro de mesa floral", en: "Floral table centrepiece" },
    short: { es: "Arreglo bajo con flores de temporada.", en: "Low arrangement with seasonal flowers." },
    description: { es: "Centro de mesa bajo con flores frescas de temporada, follaje y base de cerámica. Perfecto para bodas y cenas.", en: "Low table centrepiece with fresh seasonal flowers, foliage and ceramic base. Perfect for weddings and dinners." },
    price: 28, stock: 10, category: "decoracion",
    occasions: ["cumpleanos", "aniversario"],
    recipients: ["pareja", "ella"], tags: ["flores", "mesa"],
    rating: 4.7, reviews: 15, icon: "flower", tone: "sage", prepDays: 2,
    measures: { es: "Diámetro 30 cm", en: "30 cm diameter" },
    contents: { es: "Flores frescas, follaje y base de cerámica.", en: "Fresh flowers, foliage and ceramic base." },
    createdAt: "2026-11-08"
  },
  {
    id: "p9", slug: "box-de-rosas-preservadas", code: "YA-009",
    name: { es: "Box de rosas preservadas", en: "Preserved rose box" },
    short: { es: "Rosas que duran hasta un año en caja de terciopelo.", en: "Roses that last up to a year in a velvet box." },
    description: { es: "Rosas preservadas en tonos naturales dentro de una caja de terciopelo. Un regalo que se conserva.", en: "Preserved roses in natural tones inside a velvet box. A gift that lasts." },
    price: 38, compareAt: 46, stock: 7, category: "flores",
    occasions: ["san-valentin", "aniversario", "dia-de-las-madres"],
    recipients: ["ella", "pareja", "mama"], tags: ["rosas", "premium"],
    rating: 5, reviews: 31, icon: "gem", tone: "rose", prepDays: 2,
    measures: { es: "Caja de 20 x 20 x 10 cm", en: "Box 20 x 20 x 10 cm" },
    contents: { es: "12 rosas preservadas y caja de terciopelo.", en: "12 preserved roses and velvet box." },
    createdAt: "2026-11-22", personalization: ["color", "message"]
  },
  {
    id: "p10", slug: "cafe-gourmet-cubano", code: "YA-010",
    name: { es: "Café gourmet cubano", en: "Cuban gourmet coffee" },
    short: { es: "Paquete de café tostado con taza de cerámica.", en: "Roasted coffee pack with ceramic mug." },
    description: { es: "Café cubano tostado artesanalmente, presentado con una taza de cerámica y tarjeta. Ideal para papá o la oficina.", en: "Artisan-roasted Cuban coffee presented with a ceramic mug and card. Ideal for dad or the office." },
    price: 20, stock: 18, category: "cestas",
    occasions: ["dia-de-los-padres", "empresarial", "navidad"],
    recipients: ["el", "papa", "empresa"], tags: ["cafe", "gourmet"],
    rating: 4.8, reviews: 26, icon: "coffee", tone: "ink", prepDays: 1,
    measures: { es: "Paquete de 500 g", en: "500 g pack" },
    contents: { es: "Café 500 g, taza de cerámica y tarjeta.", en: "500 g coffee, ceramic mug and card." },
    createdAt: "2026-11-05", personalization: ["message"]
  },
  {
    id: "p11", slug: "set-de-recuerdo-de-bautizo", code: "YA-011",
    name: { es: "Set de recuerdo de bautizo", en: "Christening keepsake set" },
    short: { es: "Recuerdos delicados para un día bendecido.", en: "Delicate keepsakes for a blessed day." },
    description: { es: "Set de recuerdos con vela, estampa y bolsita de organza. Personalizable con el nombre del bebé.", en: "Keepsake set with candle, print and organza bag. Personalisable with the baby's name." },
    price: 24, stock: 14, category: "decoracion",
    occasions: ["bautizo"],
    recipients: ["ninos"], tags: ["bautizo", "recuerdo"],
    rating: 4.9, reviews: 12, icon: "baby", tone: "blush", prepDays: 2,
    measures: { es: "Set de 10 unidades", en: "Set of 10 units" },
    contents: { es: "10 velas, 10 estampas y bolsitas.", en: "10 candles, 10 prints and bags." },
    createdAt: "2026-11-01", personalization: ["message"]
  },
  {
    id: "p12", slug: "caja-corporativa", code: "YA-012",
    name: { es: "Caja corporativa de bienvenida", en: "Corporate welcome box" },
    short: { es: "Detalle elegante para clientes y equipos.", en: "Elegant detail for clients and teams." },
    description: { es: "Caja con café gourmet, chocolates, libreta y tarjeta con el logo de tu empresa. Pedidos por volumen.", en: "Box with gourmet coffee, chocolates, notebook and a card with your company logo. Bulk orders available." },
    price: 55, stock: 9, category: "cestas",
    occasions: ["empresarial", "navidad"],
    recipients: ["empresa"], tags: ["corporativo", "premium"],
    rating: 4.8, reviews: 9, icon: "briefcase", tone: "ink", prepDays: 3,
    measures: { es: "Caja de 30 x 22 x 10 cm", en: "Box 30 x 22 x 10 cm" },
    contents: { es: "Café, chocolates, libreta, bolígrafo y tarjeta.", en: "Coffee, chocolates, notebook, pen and card." },
    createdAt: "2026-11-24", personalization: ["message", "logo"]
  }
];

export const combos: Combo[] = [
  {
    id: "c1", slug: "detalle-de-cumpleanos",
    name: { es: "Detalle de cumpleaños", en: "Birthday treat" },
    description: { es: "Globos, chocolates y tarjeta para alegrar el día.", en: "Balloons, chocolates and a card to brighten the day." },
    items: [{ es: "Set de globos", en: "Balloon set" }, { es: "Caja de chocolates", en: "Chocolate box" }, { es: "Tarjeta personalizada", en: "Personalised card" }],
    occasions: ["cumpleanos"], icon: "cake", tone: "champagne", stock: 12,
    prices: { essential: 25, special: 40, premium: 60 }
  },
  {
    id: "c2", slug: "desayuno-sorpresa",
    name: { es: "Desayuno sorpresa", en: "Surprise breakfast" },
    description: { es: "Café, flores y tarjeta entregados a primera hora.", en: "Coffee, flowers and a card delivered first thing." },
    items: [{ es: "Café gourmet", en: "Gourmet coffee" }, { es: "Ramo de flores", en: "Flower bouquet" }, { es: "Tarjeta personalizada", en: "Personalised card" }],
    occasions: ["cumpleanos", "aniversario", "dia-de-las-madres"], icon: "coffee", tone: "sand", stock: 8,
    prices: { essential: 35, special: 50, premium: 70 }
  },
  {
    id: "c3", slug: "cena-romantica",
    name: { es: "Cena romántica", en: "Romantic dinner" },
    description: { es: "Velas, rosas y chocolates para una noche especial.", en: "Candles, roses and chocolates for a special night." },
    items: [{ es: "Velas aromáticas", en: "Scented candles" }, { es: "Box de rosas", en: "Rose box" }, { es: "Chocolates", en: "Chocolates" }],
    occasions: ["san-valentin", "aniversario"], icon: "wine", tone: "rose", stock: 6,
    prices: { essential: 45, special: 65, premium: 90 }
  },
  {
    id: "c4", slug: "cesta-de-bienvenida",
    name: { es: "Cesta de bienvenida", en: "Welcome hamper" },
    description: { es: "Un recibimiento cálido con café, dulces y aroma.", en: "A warm welcome with coffee, sweets and scent." },
    items: [{ es: "Café gourmet", en: "Gourmet coffee" }, { es: "Chocolates", en: "Chocolates" }, { es: "Vela aromática", en: "Scented candle" }],
    occasions: ["empresarial", "navidad"], icon: "basket", tone: "champagne", stock: 10,
    prices: { essential: 40, special: 55, premium: 80 }
  },
  {
    id: "c5", slug: "box-de-cumpleanos",
    name: { es: "Box de cumpleaños", en: "Birthday box" },
    description: { es: "Peluche, chocolates, globos y tarjeta en una caja.", en: "Teddy, chocolates, balloons and card in one box." },
    items: [{ es: "Oso de peluche", en: "Teddy bear" }, { es: "Chocolates", en: "Chocolates" }, { es: "Globos", en: "Balloons" }, { es: "Tarjeta", en: "Card" }],
    occasions: ["cumpleanos"], icon: "gift", tone: "blush", stock: 14,
    prices: { essential: 30, special: 48, premium: 68 }
  },
  {
    id: "c6", slug: "mesa-dulce-basica",
    name: { es: "Mesa dulce básica", en: "Classic dessert table" },
    description: { es: "Montaje de mesa dulce para tu celebración.", en: "Dessert table setup for your celebration." },
    items: [{ es: "Montaje y mantelería", en: "Setup and linen" }, { es: "Bases y bandejas", en: "Stands and trays" }, { es: "Decoración floral", en: "Floral decor" }],
    occasions: ["cumpleanos", "bautizo", "graduacion"], icon: "cake", tone: "sage", stock: 4,
    prices: { essential: 60, special: 90, premium: 130 }
  }
];

export const services: Service[] = [
  {
    slug: "bodas", name: { es: "Bodas", en: "Weddings" },
    short: { es: "Ceremonias y recepciones con elegancia artesanal.", en: "Ceremonies and receptions with handmade elegance." },
    description: { es: "Diseñamos la decoración completa de tu boda: ceremonia, mesa de novios, centros de mesa, arco floral y ambientación. Trabajamos con tu paleta y tu estilo.", en: "We design the full decoration for your wedding: ceremony, sweetheart table, centrepieces, floral arch and ambience. We work with your palette and style." },
    includes: [{ es: "Diseño y propuesta visual", en: "Design and visual proposal" }, { es: "Arco y decoración floral", en: "Arch and floral decor" }, { es: "Centros de mesa", en: "Table centrepieces" }, { es: "Montaje y desmontaje", en: "Setup and takedown" }],
    icon: "ring", tone: "rose", priceFrom: 350
  },
  {
    slug: "quinceaneros", name: { es: "Quinceañeros", en: "Quinceañeras" },
    short: { es: "Una fiesta de 15 con identidad propia.", en: "A fifteenth birthday with its own identity." },
    description: { es: "Creamos un concepto visual para tus 15: backdrop, mesa dulce, globos, flores y mobiliario. Cada detalle pensado para las fotos y para ti.", en: "We create a visual concept for your fifteenth: backdrop, dessert table, balloons, flowers and furniture. Every detail designed for the photos and for you." },
    includes: [{ es: "Concepto y paleta de color", en: "Concept and colour palette" }, { es: "Backdrop y globos", en: "Backdrop and balloons" }, { es: "Mesa dulce", en: "Dessert table" }, { es: "Mobiliario y montaje", en: "Furniture and setup" }],
    icon: "crown", tone: "champagne", priceFrom: 280
  },
  {
    slug: "cumpleanos", name: { es: "Cumpleaños", en: "Birthdays" },
    short: { es: "Celebraciones para todas las edades.", en: "Celebrations for every age." },
    description: { es: "Desde una mesa temática infantil hasta una cena íntima de adultos. Adaptamos la decoración al espacio y al presupuesto.", en: "From a themed kids' table to an intimate adults' dinner. We adapt the decor to the space and budget." },
    includes: [{ es: "Temática y decoración", en: "Theme and decor" }, { es: "Globos y backdrop", en: "Balloons and backdrop" }, { es: "Mesa principal", en: "Main table" }, { es: "Montaje", en: "Setup" }],
    icon: "cake", tone: "sage", priceFrom: 150
  },
  {
    slug: "bautizos-y-baby-showers", name: { es: "Bautizos y baby showers", en: "Christenings & baby showers" },
    short: { es: "Dulzura y delicadeza para recibir una vida.", en: "Sweetness and delicacy to welcome a life." },
    description: { es: "Decoración suave y elegante para bautizos y baby showers: arco de globos, mesa de regalos, flores y recuerdos personalizados.", en: "Soft, elegant decor for christenings and baby showers: balloon arch, gift table, flowers and personalised favours." },
    includes: [{ es: "Arco de globos", en: "Balloon arch" }, { es: "Mesa de regalos", en: "Gift table" }, { es: "Flores y detalles", en: "Flowers and details" }, { es: "Recuerdos", en: "Favours" }],
    icon: "baby", tone: "blush", priceFrom: 180
  },
  {
    slug: "graduaciones", name: { es: "Graduaciones", en: "Graduations" },
    short: { es: "Celebra el esfuerzo con estilo.", en: "Celebrate the effort in style." },
    description: { es: "Montajes para graduaciones: photo call, mesa de diplomas, globos y ambientación. Diseñamos para que la foto sea inolvidable.", en: "Graduation setups: photo call, diploma table, balloons and ambience. Designed to make the photo unforgettable." },
    includes: [{ es: "Photo call", en: "Photo call" }, { es: "Mesa de diplomas", en: "Diploma table" }, { es: "Globos y flores", en: "Balloons and flowers" }, { es: "Montaje", en: "Setup" }],
    icon: "crown", tone: "champagne", priceFrom: 200
  },
  {
    slug: "eventos-corporativos", name: { es: "Eventos corporativos", en: "Corporate events" },
    short: { es: "Imagen de marca en cada detalle.", en: "Brand image in every detail." },
    description: { es: "Lanzamientos, aniversarios de empresa y cenas corporativas con decoración alineada a tu marca y regalos corporativos personalizados.", en: "Launches, company anniversaries and corporate dinners with decor aligned to your brand and personalised corporate gifts." },
    includes: [{ es: "Diseño alineado a marca", en: "Brand-aligned design" }, { es: "Ambientación y flores", en: "Ambience and flowers" }, { es: "Regalos corporativos", en: "Corporate gifts" }, { es: "Montaje y logística", en: "Setup and logistics" }],
    icon: "briefcase", tone: "ink", priceFrom: 400
  }
];

export const portfolio: PortfolioItem[] = [
  { id: "w1", title: { es: "Boda en el jardín", en: "Garden wedding" }, type: "boda", style: "romantico", color: "rosa", icon: "ring", tone: "rose" },
  { id: "w2", title: { es: "Quince en blanco y oro", en: "Quince in white and gold" }, type: "quince", style: "clasico", color: "champan", icon: "crown", tone: "champagne" },
  { id: "w3", title: { es: "Cumpleaños botánico", en: "Botanical birthday" }, type: "cumple", style: "minimal", color: "verde", icon: "flower", tone: "sage" },
  { id: "w4", title: { es: "Cena corporativa", en: "Corporate dinner" }, type: "corporativo", style: "moderno", color: "negro", icon: "briefcase", tone: "ink" },
  { id: "w5", title: { es: "Bautizo de Lucía", en: "Lucía's christening" }, type: "bautizo", style: "romantico", color: "blanco", icon: "baby", tone: "blush" },
  { id: "w6", title: { es: "Boda íntima al atardecer", en: "Intimate sunset wedding" }, type: "boda", style: "minimal", color: "terracota", icon: "wine", tone: "sand" },
  { id: "w7", title: { es: "15 años glam", en: "Glam fifteenth" }, type: "quince", style: "moderno", color: "rosa", icon: "sparkles", tone: "rose" },
  { id: "w8", title: { es: "Baby shower nube", en: "Cloud baby shower" }, type: "bautizo", style: "clasico", color: "blanco", icon: "baby", tone: "blush" }
];

export const testimonials: Testimonial[] = [
  { id: "t1", name: "Mariela R.", event: { es: "Boda", en: "Wedding" }, quote: { es: "El montaje quedó soñado. Cuidaron cada detalle y llegaron puntuales.", en: "The setup was dreamy. They cared for every detail and arrived on time." }, rating: 5 },
  { id: "t2", name: "Javier & Ana", event: { es: "Aniversario", en: "Anniversary" }, quote: { es: "El desayuno sorpresa fue perfecto. Mi mamá no dejó de sonreír.", en: "The surprise breakfast was perfect. My mum couldn't stop smiling." }, rating: 5 },
  { id: "t3", name: "Daniela P.", event: { es: "Quinceañero", en: "Quinceañera" }, quote: { es: "Entendieron mi idea desde la primera reunión. La mesa dulce fue el centro de las fotos.", en: "They understood my idea from the first meeting. The dessert table was the centre of the photos." }, rating: 5 },
  { id: "t4", name: "Carlos M.", event: { es: "Empresarial", en: "Corporate" }, quote: { es: "Regalos corporativos impecables y a tiempo. Repetiremos.", en: "Impeccable corporate gifts, on time. We will repeat." }, rating: 5 },
  { id: "t5", name: "Yusmila G.", event: { es: "Bautizo", en: "Christening" }, quote: { es: "Los recuerdos personalizados fueron un detalle precioso.", en: "The personalised favours were a beautiful touch." }, rating: 5 },
  { id: "t6", name: "Laura (Miami)", event: { es: "Desde el exterior", en: "From abroad" }, quote: { es: "Pedí desde Miami para mi familia en La Habana. Me enviaron foto de la entrega.", en: "I ordered from Miami for my family in Havana. They sent me a photo of the delivery." }, rating: 5 }
];

export const faqs: Faq[] = [
  { q: { es: "¿Cómo puedo pagar mi pedido?", en: "How can I pay for my order?" }, a: { es: "Aceptamos Tropipay, Transfermóvil, EnZona, Zelle y efectivo contra entrega. Puedes subir tu comprobante y lo confirmamos manualmente.", en: "We accept Tropipay, Transfermóvil, EnZona, Zelle and cash on delivery. You can upload your receipt and we confirm it manually." } },
  { q: { es: "¿Dónde entregan?", en: "Where do you deliver?" }, a: { es: "Por ahora entregamos a domicilio en el municipio Artemisa y puedes recoger gratis en nuestro local de Artemisa. La tarifa y la fecha se muestran en el carrito y al pagar.", en: "For now we deliver to homes in the municipality of Artemisa, and you can pick up for free at our store in Artemisa. The fee and date are shown in the cart and at checkout." } },
  { q: { es: "¿Puedo pedir desde el exterior?", en: "Can I order from abroad?" }, a: { es: "Sí. Elige «Desde el exterior», indica los datos del destinatario y te enviamos la confirmación y una foto de la entrega.", en: "Yes. Choose “From abroad”, enter the recipient's details and we will send you confirmation and a photo of the delivery." } },
  { q: { es: "¿Con cuánta antelación debo pedir?", en: "How far in advance should I order?" }, a: { es: "Los regalos necesitan entre 1 y 3 días. Para eventos, recomendamos reservar con al menos 3 semanas de antelación.", en: "Gifts need 1 to 3 days. For events, we recommend booking at least 3 weeks in advance." } },
  { q: { es: "¿Puedo personalizar mi regalo?", en: "Can I personalise my gift?" }, a: { es: "Sí. Muchos productos admiten tarjeta, nombre, colores o foto. Verás las opciones en la ficha del producto.", en: "Yes. Many products accept a card, name, colours or photo. You will see the options on the product page." } },
  { q: { es: "¿Cómo sé si mi fecha de evento está libre?", en: "How do I know if my event date is free?" }, a: { es: "En el formulario de eventos puedes consultar la disponibilidad antes de enviar la solicitud.", en: "In the event form you can check availability before sending the request." } },
  { q: { es: "¿Hacen entregas anónimas?", en: "Do you do anonymous deliveries?" }, a: { es: "Sí, marca la opción de entrega anónima y no revelaremos quién envía el regalo.", en: "Yes, tick the anonymous delivery option and we will not reveal who sent the gift." } },
  { q: { es: "¿Puedo cambiar o cancelar un pedido?", en: "Can I change or cancel an order?" }, a: { es: "Escríbenos lo antes posible. Si el pedido aún no está en preparación, lo ajustamos sin coste.", en: "Write to us as soon as possible. If the order is not yet in preparation, we adjust it at no cost." } },
  { q: { es: "¿Los precios son en dólares?", en: "Are prices in dollars?" }, a: { es: "Sí, los precios están en USD. Si lo necesitas, te mostramos el equivalente en CUP con la tasa del día.", en: "Yes, prices are in USD. If you need it, we show the CUP equivalent at the daily rate." } },
  { q: { es: "¿Cómo recibo mi pedido?", en: "How do I receive my order?" }, a: { es: "Puedes elegir entrega a domicilio o recogida en el local. Te avisamos cuando el pedido esté listo.", en: "You can choose home delivery or pickup at the studio. We notify you when the order is ready." } }
];

export const policies: Policy[] = [
  {
    slug: "envios", title: { es: "Política de envíos", en: "Shipping policy" }, updated: "2026-12-01",
    sections: [
      { h: { es: "Zonas y tarifas", en: "Areas and fees" }, p: { es: "Por ahora entregamos a domicilio en el municipio Artemisa y puedes recoger gratis en nuestro local de Artemisa. La tarifa y la fecha se muestran en el carrito y al pagar.", en: "For now we deliver to homes in the municipality of Artemisa, and you can pick up for free at our store in Artemisa. The fee and date are shown in the cart and at checkout." } },
      { h: { es: "Plazos", en: "Lead times" }, p: { es: "Los regalos se preparan en 1 a 3 días laborables. La entrega se coordina contigo según la franja elegida.", en: "Gifts are prepared in 1 to 3 business days. Delivery is arranged with you according to the chosen time slot." } },
      { h: { es: "Recogida", en: "Pickup" }, p: { es: "También puedes recoger tu pedido en nuestro local sin coste adicional. Te avisaremos cuando esté listo.", en: "You can also collect your order at our studio at no extra cost. We will let you know when it is ready." } }
    ]
  },
  {
    slug: "devoluciones", title: { es: "Política de devoluciones", en: "Returns policy" }, updated: "2026-12-01",
    sections: [
      { h: { es: "Productos perecederos", en: "Perishable products" }, p: { es: "Por la naturaleza de flores, alimentos y productos personalizados, no se aceptan devoluciones salvo defecto de calidad.", en: "Due to the nature of flowers, food and personalised products, returns are not accepted except for quality defects." } },
      { h: { es: "Incidencias", en: "Issues" }, p: { es: "Si tu pedido llega dañado o incompleto, escríbenos en las primeras 24 horas con fotos y lo resolvemos.", en: "If your order arrives damaged or incomplete, write to us within the first 24 hours with photos and we will resolve it." } }
    ]
  },
  {
    slug: "privacidad", title: { es: "Política de privacidad", en: "Privacy policy" }, updated: "2026-12-01",
    sections: [
      { h: { es: "Datos que recogemos", en: "Data we collect" }, p: { es: "Recogemos los datos necesarios para gestionar pedidos y solicitudes: nombre, contacto, dirección de entrega y preferencias.", en: "We collect the data needed to manage orders and requests: name, contact, delivery address and preferences." } },
      { h: { es: "Uso y conservación", en: "Use and retention" }, p: { es: "Usamos tus datos solo para atender tu pedido o solicitud. No vendemos datos personales. Puedes pedir su eliminación escribiéndonos.", en: "We use your data only to handle your order or request. We do not sell personal data. You can request deletion by writing to us." } },
      { h: { es: "Marketing", en: "Marketing" }, p: { es: "Solo enviamos correos comerciales con tu consentimiento expreso y puedes darte de baja con un clic.", en: "We only send commercial emails with your express consent and you can unsubscribe with one click." } }
    ]
  },
  {
    slug: "terminos", title: { es: "Términos y condiciones", en: "Terms and conditions" }, updated: "2026-12-01",
    sections: [
      { h: { es: "Pedidos", en: "Orders" }, p: { es: "Un pedido queda confirmado cuando verificamos el pago o el comprobante. Los precios están en USD y pueden variar hasta la confirmación.", en: "An order is confirmed when we verify payment or receipt. Prices are in USD and may change until confirmation." } },
      { h: { es: "Eventos", en: "Events" }, p: { es: "La fecha de un evento se bloquea con el anticipo acordado. El saldo se abona antes del montaje según el presupuesto.", en: "An event date is locked with the agreed deposit. The balance is paid before setup according to the quote." } },
      { h: { es: "Responsabilidad", en: "Liability" }, p: { es: "Nos comprometemos a entregar lo acordado. Las variaciones naturales de flores y productos de temporada se sustituyen por equivalentes de igual valor.", en: "We commit to delivering what was agreed. Natural variations in flowers and seasonal products are replaced with equivalents of equal value." } }
    ]
  },
  {
    slug: "cookies", title: { es: "Política de cookies", en: "Cookie policy" }, updated: "2026-12-01",
    sections: [
      { h: { es: "Qué son", en: "What they are" }, p: { es: "Las cookies son pequeños archivos que ayudan a que la web funcione y a medir su uso.", en: "Cookies are small files that help the site work and measure its use." } },
      { h: { es: "Cuáles usamos", en: "Which we use" }, p: { es: "Usamos cookies técnicas necesarias y, con tu permiso, cookies de analítica. Puedes cambiar tu elección cuando quieras.", en: "We use necessary technical cookies and, with your permission, analytics cookies. You can change your choice at any time." } }
    ]
  }
];

export const guides: Guide[] = [
  {
    slug: "que-regalar-a-mama-en-cuba", title: { es: "Qué regalar a mamá en Cuba", en: "What to gift your mum in Cuba" }, date: "2026-11-20",
    excerpt: { es: "Ideas prácticas y bonitas para sorprender a mamá sin gastar de más.", en: "Practical, lovely ideas to surprise your mum without overspending." },
    sections: [
      { h: { es: "Empieza por lo que le gusta", en: "Start with what she loves" }, p: { es: "Piensa en sus rutinas: café por la mañana, flores en la sala, una vela al final del día. Un detalle que encaje con su día a día se disfruta más.", en: "Think about her routines: morning coffee, flowers in the living room, a candle at the end of the day. A detail that fits her daily life is enjoyed more." } },
      { h: { es: "Combina algo útil con algo bonito", en: "Combine something useful with something lovely" }, p: { es: "Una cesta de desayuno o un ramo con chocolates funciona muy bien: hay algo para comer y algo para mirar.", en: "A breakfast basket or a bouquet with chocolates works very well: something to eat and something to look at." } },
      { h: { es: "Presupuestos", en: "Budgets" }, p: { es: "Con 15 USD puedes elegir una vela o una tarjeta con flores; con 30, un ramo; con 60, una cesta completa. Lo importante es el mensaje.", en: "For USD 15 you can choose a candle or a card with flowers; for 30, a bouquet; for 60, a full basket. The message is what matters." } }
    ]
  },
  {
    slug: "cuanto-cuesta-decorar-una-fiesta-de-15", title: { es: "Cuánto cuesta decorar una fiesta de 15", en: "How much does decorating a fifteenth cost" }, date: "2026-11-22",
    excerpt: { es: "Qué influye en el precio y cómo planificar tu presupuesto.", en: "What affects the price and how to plan your budget." },
    sections: [
      { h: { es: "Los factores", en: "The factors" }, p: { es: "Influyen el tamaño del espacio, la cantidad de mesas, el tipo de flores, el backdrop y si hay montaje y desmontaje. No es lo mismo un salón que un jardín.", en: "The size of the space, number of tables, type of flowers, backdrop and whether setup and takedown are included all matter. A hall is not the same as a garden." } },
      { h: { es: "Rangos orientativos", en: "Guide ranges" }, p: { es: "Un montaje básico de mesa dulce y globos puede empezar en 150 USD; un diseño completo con backdrop y flores suele estar entre 280 y 600 USD.", en: "A basic dessert table and balloon setup can start at USD 150; a full design with backdrop and flowers usually ranges from USD 280 to 600." } },
      { h: { es: "Cómo ahorrar", en: "How to save" }, p: { es: "Reutiliza mobiliario, elige flores de temporada y concentra el presupuesto en la zona de fotos. Podemos adaptar la propuesta a tu cifra.", en: "Reuse furniture, choose seasonal flowers and concentrate the budget on the photo area. We can adapt the proposal to your figure." } }
    ]
  },
  {
    slug: "como-enviar-un-regalo-a-cuba-desde-el-exterior", title: { es: "Cómo enviar un regalo a Cuba desde el exterior", en: "How to send a gift to Cuba from abroad" }, date: "2026-11-26",
    excerpt: { es: "Paso a paso para comprar desde fuera y entregar en Cuba.", en: "Step by step to buy from abroad and deliver in Cuba." },
    sections: [
      { h: { es: "Elige el regalo", en: "Choose the gift" }, p: { es: "Selecciona un producto o combo y elige «Desde el exterior» al finalizar la compra.", en: "Select a product or gift set and choose “From abroad” at checkout." } },
      { h: { es: "Datos del destinatario", en: "Recipient details" }, p: { es: "Indica nombre, teléfono y la dirección exacta en Artemisa. Si es sorpresa, marca la entrega anónima.", en: "Provide name, phone and the exact address in Artemisa. If it is a surprise, tick anonymous delivery." } },
      { h: { es: "Pago y confirmación", en: "Payment and confirmation" }, p: { es: "Puedes pagar con Zelle o subir el comprobante de otra pasarela. Te confirmamos por correo o WhatsApp y te enviamos una foto de la entrega.", en: "You can pay with Zelle or upload the receipt from another gateway. We confirm by email or WhatsApp and send you a photo of the delivery." } }
    ]
  }
];

export { provinces, blockedDates } from "./zones";