// Textos propios de cada página de ocasión (/regalos/[ocasion]). La primera frase responde a lo que
// la gente busca («qué regalar a mamá en Artemisa») y luego se amplía. Sin datos inventados:
// precios y productos salen del catálogo; plazos y zonas, de cómo trabaja hoy la tienda.
import type { LText } from "@/lib/i18n";

export type OccasionPage = { intro: LText; tips: LText[]; faqs: { q: LText; a: LText }[] };

const common = {
  delivery: {
    q: { es: "¿Entregan el mismo día?", en: "Do you deliver the same day?" },
    a: {
      es: "Entregamos en toda la provincia de Artemisa en la fecha y franja que elijas al pedir.\n[pickup] También puedes recoger en nuestro local.\nCada producto indica cuántos días necesitamos para prepararlo; si pides con ese margen, llega el día que quieres.",
      en: "We deliver within Artemisa municipality on the date and time slot you choose.\n[pickup] You can also pick up at our shop.\nEach product shows how many days we need to prepare it; order with that margin and it arrives on your day."
    }
  },
  abroad: {
    q: { es: "¿Puedo pedirlo desde fuera de Cuba?", en: "Can I order from outside Cuba?" },
    a: {
      es: "Sí. Eliges «Desde el exterior», pones tus datos y los de quien lo recibe, y te mandamos la confirmación y una foto de la entrega.",
      en: "Yes. Choose “From abroad”, add your details and the recipient's, and we send you the confirmation and a photo of the delivery."
    }
  },
  card: {
    q: { es: "¿Puedo añadir una dedicatoria?", en: "Can I add a message?" },
    a: {
      es: "Sí, al finalizar la compra escribes el mensaje de la tarjeta. Si quieres que sea sorpresa, marca la entrega anónima.",
      en: "Yes, you write the card message at checkout. For a surprise, choose anonymous delivery."
    }
  }
};

export const occasionPages: Record<string, OccasionPage> = {
  cumpleanos: {
    intro: {
      es: "Para un cumpleaños en Artemisa funcionan muy bien una cesta o caja con flores, dulces y un detalle personalizado, o un combo listo con globos. Puedes elegir el día y la hora de la entrega, poner una dedicatoria y pedirlo desde Cuba o desde el exterior.",
      en: "For a birthday in Artemisa, a hamper or box with flowers, sweets and a personal touch works well, or a ready-made combo with balloons. Choose the delivery day and time, add a message and order from Cuba or abroad."
    },
    tips: [
      { es: "Si no sabes qué le gusta, usa «Regalo ideal»: cuatro preguntas y te proponemos opciones.", en: "Not sure what they like? Try the Gift finder: four questions and we suggest options." },
      { es: "Para una fiesta en casa, mira también la decoración con globos en Servicios.", en: "For a party at home, also see balloon decoration under Services." }
    ],
    faqs: [common.delivery, common.card, common.abroad]
  },
  aniversario: {
    intro: {
      es: "Para un aniversario, lo más pedido son flores con una cena o desayuno sorpresa y una tarjeta con mensaje. Si es para tu pareja, puedes programar la entrega a la hora exacta y que llegue sin decir quién la manda.",
      en: "For an anniversary, flowers with a surprise dinner or breakfast and a card are the favourites. You can schedule the exact delivery time and send it anonymously."
    },
    tips: [{ es: "Arma tu regalo eligiendo la caja y los detalles uno a uno.", en: "Build your own gift by choosing the box and each detail." }],
    faqs: [common.card, common.delivery, common.abroad]
  },
  "san-valentin": {
    intro: {
      es: "Para San Valentín conviene pedir con unos días de margen: es una de las fechas con más pedidos. Rosas, peluches, chocolates y desayunos sorpresa son lo más buscado, y la entrega puede ser anónima con tarjeta.",
      en: "For Valentine's Day, order a few days ahead: it is one of our busiest dates. Roses, plush toys, chocolates and surprise breakfasts are the favourites, with anonymous delivery and a card."
    },
    tips: [{ es: "Reserva franja horaria pronto: el 14 de febrero se llenan las de la mañana.", en: "Book your time slot early: morning slots fill up on February 14." }],
    faqs: [common.delivery, common.card, common.abroad]
  },
  "dia-de-las-madres": {
    intro: {
      es: "Para el Día de las Madres en Cuba (segundo domingo de mayo) lo que más se regala son flores, cestas con dulces y detalles personalizados con foto.\n[online] Si estás fuera, puedes pagar desde donde estés y recibir la foto de la entrega a mamá.",
      en: "For Mother's Day in Cuba (second Sunday of May), flowers, sweet hampers and personalised photo gifts are the favourites.\n[online] If you live abroad, pay from wherever you are and get a photo of the delivery."
    },
    tips: [{ es: "Pide con al menos tres días de antelación: el fin de semana se llena.", en: "Order at least three days ahead: the weekend fills up." }],
    faqs: [common.abroad, common.delivery, common.card]
  },
  "dia-de-los-padres": {
    intro: {
      es: "Para el Día de los Padres (tercer domingo de junio) gustan las cajas con bebidas, dulces y un detalle útil, o una tarjeta personalizada con foto. Eliges la fecha de entrega en Artemisa.\n[pickup] O, si prefieres, lo recoges en el local.",
      en: "For Father's Day (third Sunday of June), boxes with drinks, sweets and a useful detail, or a personalised photo card, go down well. Pick a delivery date in Artemisa.\n[pickup] Or collect it at the shop if you prefer."
    },
    tips: [{ es: "Filtra por presupuesto para ver solo lo que encaja.", en: "Filter by budget to see only what fits." }],
    faqs: [common.delivery, common.abroad, common.card]
  },
  graduacion: {
    intro: {
      es: "Para una graduación, flores y un detalle con su nombre son el regalo clásico; para la celebración, ofrecemos decoración de mesa y fondo para fotos. Puedes pedir el regalo en la tienda y la decoración en «Solicitar evento».",
      en: "For a graduation, flowers and a personalised detail are the classic gift; for the party we offer table decoration and photo backdrops. Order the gift in the shop and the decoration via “Request an event”."
    },
    tips: [{ es: "Si es un acto con fecha fija, programa la entrega para esa mañana.", en: "If the ceremony has a fixed date, schedule delivery for that morning." }],
    faqs: [common.delivery, common.card, common.abroad]
  },
  bautizo: {
    intro: {
      es: "Para un bautizo regalamos detalles delicados (cestas para el bebé, flores para la familia) y decoramos la celebración en tonos suaves. La decoración se reserva con anticipo para asegurar la fecha.",
      en: "For a christening we offer delicate gifts (baby hampers, flowers for the family) and decorate the party in soft tones. Decoration is booked with a deposit to secure the date."
    },
    tips: [{ es: "Consulta la disponibilidad del día en «Reservar cita» antes de pedir la decoración.", en: "Check the day's availability under “Book an appointment” before ordering decoration." }],
    faqs: [common.delivery, common.card, common.abroad]
  },
  navidad: {
    intro: {
      es: "Para Navidad y fin de año preparamos cestas para la familia y regalos de empresa, con entrega programada en Artemisa. Si son varios regalos para una empresa, escríbenos y te hacemos un presupuesto.",
      en: "For Christmas and New Year we prepare family hampers and corporate gifts, with scheduled delivery in Artemisa. For several corporate gifts, message us for a quote."
    },
    tips: [{ es: "Del 20 al 31 de diciembre hay mucha demanda: pide con una semana de margen.", en: "December 20–31 is very busy: order a week ahead." }],
    faqs: [common.delivery, common.abroad, common.card]
  },
  empresarial: {
    intro: {
      es: "Para regalos de empresa (clientes, equipo, bienvenidas) preparamos cajas iguales o personalizadas con la marca, con entrega en una sola dirección o en varias dentro de Artemisa.",
      en: "For corporate gifts (clients, staff, welcomes) we prepare matching or branded boxes, invoiced and delivered to one address or several within Artemisa."
    },
    tips: [{ es: "Para más de 10 unidades, pide presupuesto por WhatsApp.", en: "For more than 10 units, ask for a quote on WhatsApp." }],
    faqs: [common.delivery, common.card, common.abroad]
  }
};
