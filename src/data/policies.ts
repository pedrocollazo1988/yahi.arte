import type { LText } from "@/lib/i18n";

/**
 * Políticas públicas de la tienda. En cada texto, una línea en blanco separa párrafos
 * y las líneas que empiezan por «• » se muestran como lista.
 * Los datos de contacto (correo, WhatsApp, dirección) no van aquí: la página los toma del panel.
 */
export type Cond = "pickup" | "online" | "cash" | "!pickup" | "!online" | "!cash";
/**
 * Las pasarelas y la recogida se activan en el panel. Para que los textos no hablen de lo que está apagado:
 * - `when` en una sección la oculta si no se cumple;
 * - una línea que empieza por «[pickup] », «[online] », «[cash] » (o con «!» delante: «[!online] ») solo sale si se cumple;
 * - {{pagos}} se cambia por los métodos activos. Lo resuelve adaptText (src/lib/store-options.ts).
 */
export type Policy = { slug: string; title: LText; intro: LText; updated: string; sections: { h: LText; p: LText; when?: Cond }[] };

const UPDATED = "2026-12-11";

export const policies: Policy[] = [
  {
    slug: "envios",
    title: { es: "Política de envíos y entregas", en: "Shipping and delivery policy" },
    intro: {
      es: "Cómo, cuándo y dónde entregamos tus regalos, cuánto cuesta y qué pasa si la entrega no se puede hacer.",
      en: "How, when and where we deliver your gifts, what it costs and what happens if delivery cannot be made."
    },
    updated: UPDATED,
    sections: [
      {
        h: { es: "Zonas de entrega", en: "Delivery areas" },
        p: {
          es: "Por ahora entregamos a domicilio solo dentro de la provincia de Artemisa (sus 11 municipios).\n[pickup] También puedes recoger tu pedido gratis en nuestro local de Artemisa.\n\nIremos abriendo otras zonas poco a poco. Las zonas activas, con su tarifa y su pedido mínimo, son siempre las que aparecen en el carrito y al pagar; si tu dirección no aparece, todavía no llegamos allí.",
          en: "For now we only deliver to homes withacross Artemisa province.\n[pickup] You can also pick up your order for free at our store in Artemisa.\n\nWe will open other areas step by step. The active areas, with their fee and minimum order, are always the ones shown in the cart and at checkout; if your address is not listed, we do not reach it yet."
        }
      },
      {
        h: { es: "Tarifas", en: "Fees" },
        p: {
          es: "• [pickup] La recogida en el local no tiene coste.\n• La entrega a domicilio tiene una tarifa por zona que verás antes de pagar, nunca después.\n• Algunas zonas tienen envío gratis a partir de cierto importe, y algunos cupones incluyen envío gratis. Si aplica, el carrito lo muestra.\n• Los precios están en USD. Si lo necesitas, te mostramos el equivalente en CUP con la tasa del día.",
          en: "• [pickup] Pickup at the store is free.\n• Home delivery has a fee per area that you will see before paying, never afterwards.\n• Some areas have free delivery above a certain amount, and some coupons include free delivery. When it applies, the cart shows it.\n• Prices are in USD. If you need it, we show the CUP equivalent at the daily rate."
        }
      },
      {
        h: { es: "Plazos de preparación y entrega", en: "Preparation and delivery times" },
        p: {
          es: "Cada producto indica sus días de preparación (normalmente de 1 a 3). El checkout calcula la primera fecha posible según el producto que más tarda, y tú eliges el día y la franja horaria entre las disponibles.\n\nAlgunos días pueden estar cerrados por festivos o por agenda completa; esos días no se pueden elegir. Para fechas muy señaladas (14 de febrero, Día de las Madres, fin de año) te recomendamos pedir con varios días de antelación.",
          en: "Each product shows its preparation days (usually 1 to 3). Checkout calculates the earliest possible date based on the slowest item, and you choose the day and time slot among those available.\n\nSome days may be closed for holidays or a full schedule; those days cannot be selected. For busy dates (14 February, Mother's Day, New Year) we recommend ordering several days in advance."
        }
      },
      {
        h: { es: "Recogida en el local", en: "Store pickup" },
        when: "pickup",
        p: {
          es: "Te avisamos cuando tu pedido esté listo. Al recogerlo, indica el número de pedido (por ejemplo YA-2026-0001) o muestra el ticket con código QR que te enviamos. Puede recogerlo otra persona si nos das su nombre al hacer el pedido.\n\nGuardamos los pedidos listos durante 3 días. Las flores y productos frescos conviene recogerlos el mismo día, porque pierden frescura.",
          en: "We let you know when your order is ready. When collecting it, give the order number (for example YA-2026-0001) or show the ticket with QR code we send you. Someone else can collect it if you give us their name when ordering.\n\nWe hold ready orders for 3 days. Flowers and fresh products should be collected the same day, as they lose freshness."
        }
      },
      {
        h: { es: "Entrega a domicilio", en: "Home delivery" },
        p: {
          es: "• Entregamos en la dirección y la franja elegidas. Si vamos a retrasarnos, te avisamos por WhatsApp o correo.\n• Necesitamos un teléfono del destinatario para coordinar la llegada.\n• Si nadie puede recibir el pedido, intentamos contactar contigo y con el destinatario. Si no es posible, el pedido vuelve al local y coordinamos una segunda entrega, que puede tener coste.\n• No dejamos regalos en la calle ni con personas que no se identifiquen, salvo que tú nos lo autorices.",
          en: "• We deliver to the chosen address and time slot. If we are running late, we let you know by WhatsApp or email.\n• We need the recipient's phone number to arrange the arrival.\n• If nobody can receive the order, we try to contact you and the recipient. If that is not possible, the order returns to the store and we arrange a second delivery, which may have a cost.\n• We do not leave gifts in the street or with people who do not identify themselves, unless you authorise it."
        }
      },
      {
        h: { es: "Regalos desde el exterior y entregas sorpresa", en: "Gifts from abroad and surprise deliveries" },
        p: {
          es: "Si compras desde fuera de Cuba, indica los datos del destinatario en Artemisa. Te enviamos la confirmación y, cuando lo entregamos, una foto de la entrega (si el destinatario lo permite).\n\nPuedes marcar la entrega como anónima: no diremos quién envía el regalo. También puedes añadir una dedicatoria, que llega impresa o como tarjeta digital con código QR.",
          en: "If you buy from outside Cuba, enter the recipient's details in Artemisa. We send you the confirmation and, once delivered, a delivery photo (if the recipient agrees).\n\nYou can mark the delivery as anonymous: we will not say who sent the gift. You can also add a message, printed or as a digital card with a QR code."
        }
      },
      {
        h: { es: "Seguimiento", en: "Tracking" },
        p: {
          es: "Desde el enlace de tu pedido puedes ver su estado en todo momento: recibido, pago confirmado, en preparación, listo, en camino y entregado. Si tienes cuenta, también lo ves en «Mi cuenta».",
          en: "From your order link you can see its status at any time: received, payment confirmed, in preparation, ready, on the way and delivered. If you have an account, you also see it in «My account»."
        }
      }
    ]
  },
  {
    slug: "devoluciones",
    title: { es: "Cambios, devoluciones y reembolsos", en: "Exchanges, returns and refunds" },
    intro: {
      es: "Qué hacer si algo llega mal, qué productos se pueden cambiar y cómo y cuándo devolvemos el dinero.",
      en: "What to do if something arrives wrong, which products can be exchanged and how and when we refund."
    },
    updated: UPDATED,
    sections: [
      {
        h: { es: "Nuestro compromiso", en: "Our commitment" },
        p: {
          es: "Queremos que cada regalo llegue como lo imaginaste. Si algo no está bien por un error nuestro, lo arreglamos: rehacemos el producto, lo cambiamos por otro de igual valor o te devolvemos el dinero.",
          en: "We want every gift to arrive as you imagined it. If something is wrong because of our mistake, we fix it: we remake the product, exchange it for another of equal value or refund you."
        }
      },
      {
        h: { es: "Productos que no admiten devolución", en: "Products that cannot be returned" },
        p: {
          es: "Por higiene o por su naturaleza, no aceptamos devoluciones por cambio de opinión de:\n• Flores naturales, plantas y arreglos frescos.\n• Tartas, dulces, chocolates y otros alimentos.\n• Productos personalizados (con nombre, foto, fecha o diseño a medida).\n• Globos ya inflados y productos de un solo uso.\n\nEstos productos sí se reponen o reembolsan si llegan dañados, incompletos o distintos de lo pedido.",
          en: "For hygiene reasons or because of their nature, we do not accept returns for a change of mind on:\n• Fresh flowers, plants and fresh arrangements.\n• Cakes, sweets, chocolates and other food.\n• Personalised products (with a name, photo, date or custom design).\n• Inflated balloons and single-use products.\n\nThese products are replaced or refunded if they arrive damaged, incomplete or different from what was ordered."
        }
      },
      {
        h: { es: "Productos que sí se pueden cambiar", en: "Products that can be exchanged" },
        p: {
          es: "Los artículos no perecederos y sin personalizar (peluches, velas, cajas, decoración) se pueden cambiar en un plazo de 7 días desde la entrega si están sin usar y con su embalaje. El cambio se hace en el local de Artemisa; si necesitas que lo recojamos, el envío corre por tu cuenta.",
          en: "Non-perishable, non-personalised items (plush toys, candles, boxes, decor) can be exchanged within 7 days of delivery if unused and in their packaging. Exchanges are made at our Artemisa store; if you need us to collect it, delivery is at your expense."
        }
      },
      {
        h: { es: "Si tu pedido llega con un problema", en: "If your order arrives with a problem" },
        p: {
          es: "Escríbenos en las primeras 24 horas desde la entrega (el mismo día para flores y tartas) por WhatsApp o correo, con:\n• Tu número de pedido.\n• Fotos del producto y del embalaje.\n• Una breve descripción de lo ocurrido.\n\nTe respondemos en un plazo máximo de 48 horas con la solución.",
          en: "Write to us within 24 hours of delivery (the same day for flowers and cakes) by WhatsApp or email, with:\n• Your order number.\n• Photos of the product and packaging.\n• A short description of what happened.\n\nWe reply within 48 hours at most with the solution."
        }
      },
      {
        h: { es: "Cancelar o cambiar un pedido", en: "Cancelling or changing an order" },
        p: {
          es: "• Antes de que empecemos a prepararlo: puedes cambiarlo o cancelarlo sin coste.\n• Ya en preparación: podemos cobrar lo que ya se haya gastado en materiales, sobre todo en productos frescos o personalizados.\n• En camino o entregado: no se puede cancelar.",
          en: "• Before we start preparing it: you can change or cancel it at no cost.\n• Already in preparation: we may charge for materials already used, especially for fresh or personalised products.\n• On the way or delivered: it cannot be cancelled."
        }
      },
      {
        h: { es: "Eventos, decoraciones y alquiler de kits", en: "Events, decorations and kit rental" },
        p: {
          es: "El anticipo de un evento reserva la fecha y cubre el diseño y la compra de materiales, por eso no se devuelve si cancelas. Si nos avisas con al menos 15 días, puedes pasar la reserva a otra fecha disponible una vez.\n\nEn el alquiler de kits de decoración, el depósito de garantía se devuelve completo al devolver el kit en buen estado. Si falta alguna pieza o está dañada, se descuenta su valor del depósito.",
          en: "An event deposit reserves the date and covers design and materials, so it is not refunded if you cancel. If you let us know at least 15 days ahead, you can move the booking to another available date once.\n\nFor decor kit rentals, the security deposit is refunded in full when the kit is returned in good condition. If a piece is missing or damaged, its value is deducted from the deposit."
        }
      },
      {
        h: { es: "Reembolsos", en: "Refunds" },
        p: {
          es: "[online] Devolvemos el dinero por el mismo método con el que pagaste, en un plazo de 3 a 10 días hábiles desde que aprobamos el reembolso.\n[cash] Si pagaste en efectivo, te devolvemos el efectivo en un plazo de 3 a 10 días hábiles desde que aprobamos el reembolso, en nuestro local o en una entrega que acordemos contigo.\nSi lo prefieres, podemos darte el importe en una tarjeta regalo de Yahi@rte para usarla cuando quieras.\n\nLos costes de envío solo se reembolsan si el error fue nuestro.",
          en: "[online] We refund using the same method you paid with, within 3 to 10 business days from when we approve the refund.\n[cash] If you paid in cash, we return the cash within 3 to 10 business days from when we approve the refund, at our store or on a delivery we arrange with you.\nIf you prefer, we can give you the amount as a Yahi@rte gift card to use whenever you like.\n\nDelivery costs are only refunded if the mistake was ours."
        }
      },
      {
        h: { es: "Tarjetas regalo", en: "Gift cards" },
        p: {
          es: "Las tarjetas regalo no se cambian por dinero. El saldo que no uses en una compra queda disponible para la siguiente hasta su fecha de caducidad, si la tiene.",
          en: "Gift cards cannot be exchanged for cash. Any balance you do not use in one purchase stays available for the next until its expiry date, if it has one."
        }
      }
    ]
  },
  {
    slug: "privacidad",
    title: { es: "Política de privacidad", en: "Privacy policy" },
    intro: {
      es: "Qué datos personales tratamos, para qué, durante cuánto tiempo, con quién los compartimos y qué derechos tienes.",
      en: "Which personal data we process, why, for how long, who we share it with and what rights you have."
    },
    updated: UPDATED,
    sections: [
      {
        h: { es: "Quién es responsable", en: "Who is responsible" },
        p: {
          es: "Yahi@rte, tienda de regalos y decoración de eventos en Artemisa (Cuba), es responsable de los datos que recogemos en esta web. Puedes escribirnos por los medios de contacto que aparecen al final de esta página.\n\nTratamos tus datos conforme a la Ley 149/2022 de Protección de Datos Personales de Cuba y aplicamos los principios de minimización, finalidad y seguridad.",
          en: "Yahi@rte, a gift and event decoration store in Artemisa (Cuba), is responsible for the data we collect on this website. You can write to us using the contact details at the end of this page.\n\nWe process your data in accordance with Cuba's Personal Data Protection Law 149/2022 and apply the principles of minimisation, purpose limitation and security."
        }
      },
      {
        h: { es: "Qué datos recogemos", en: "What data we collect" },
        p: {
          es: "• Pedidos: nombre, teléfono, correo, dirección de entrega, datos del destinatario, dedicatoria y notas.\n• [online] Pagos: método elegido y el comprobante que subas. No guardamos números de tarjeta.\n• [!online] Pagos: el método de pago elegido.\n• Cuenta de cliente (opcional): nombre, correo, contraseña cifrada, direcciones, favoritos y fechas especiales.\n• Citas y eventos: fecha, tipo de servicio, presupuesto y detalles del evento.\n• Seguridad: dirección IP, navegador y hora de acceso, para proteger tu cuenta y evitar fraudes.\n• Contacto y boletín: lo que nos escribes y, si te suscribes, tu correo.",
          en: "• Orders: name, phone, email, delivery address, recipient's details, message and notes.\n• [online] Payments: the chosen method and any receipt you upload. We do not store card numbers.\n• [!online] Payments: the chosen payment method.\n• Customer account (optional): name, email, encrypted password, addresses, favourites and special dates.\n• Appointments and events: date, type of service, budget and event details.\n• Security: IP address, browser and access time, to protect your account and prevent fraud.\n• Contact and newsletter: what you write to us and, if you subscribe, your email."
        }
      },
      {
        h: { es: "Para qué los usamos", en: "What we use them for" },
        p: {
          es: "• Preparar, entregar y cobrar tu pedido, y avisarte de su estado.\n• Gestionar tus citas y eventos, y enviarte recordatorios.\n• Mantener tu cuenta, tus favoritos y tus fechas especiales (te avisamos 7 días antes si lo activas).\n• Recordarte una sola vez un carrito sin terminar, si diste tu correo y tu permiso.\n• Enviarte novedades y ofertas solo si te suscribes; puedes darte de baja con un clic.\n• Cumplir obligaciones legales y proteger la tienda frente a fraudes.",
          en: "• Preparing, delivering and charging for your order, and updating you on its status.\n• Managing your appointments and events, and sending you reminders.\n• Keeping your account, favourites and special dates (we notify you 7 days before if you enable it).\n• Reminding you once about an unfinished cart, if you gave your email and permission.\n• Sending news and offers only if you subscribe; you can unsubscribe with one click.\n• Meeting legal obligations and protecting the store against fraud."
        }
      },
      {
        h: { es: "Con quién los compartimos", en: "Who we share them with" },
        p: {
          es: "No vendemos ni alquilamos tus datos. Solo los compartimos con quien nos ayuda a prestar el servicio y en la medida necesaria:\n• El repartidor, que recibe el nombre, teléfono y dirección del destinatario.\n• [online] La pasarela o el banco del método de pago que elijas.\n• Nuestro proveedor de alojamiento web (Hostinger) y el servicio de correo con el que enviamos las notificaciones.\n• Google Calendar, para organizar las citas en nuestra agenda.\n• Google Analytics, solo si aceptas las cookies de analítica.\n• Las autoridades, cuando la ley lo exija.",
          en: "We do not sell or rent your data. We only share it with those who help us provide the service, and only as needed:\n• The courier, who receives the recipient's name, phone and address.\n• [online] The gateway or bank of the payment method you choose.\n• Our web hosting provider (Hostinger) and the email service we use for notifications.\n• Google Calendar, to organise appointments in our schedule.\n• Google Analytics, only if you accept analytics cookies.\n• Authorities, when required by law."
        }
      },
      {
        h: { es: "Cuánto tiempo los guardamos", en: "How long we keep them" },
        p: {
          es: "• Pedidos y facturación: el tiempo que exige la normativa contable y fiscal.\n• Cuenta de cliente: mientras la mantengas abierta.\n• Carritos de invitado: se borran a las 24 horas.\n• Códigos de verificación: caducan a los 10 minutos y se borran a diario.\n• Boletín: hasta que te des de baja.\n• Registros de seguridad: el tiempo necesario para investigar incidentes.",
          en: "• Orders and invoicing: as long as accounting and tax rules require.\n• Customer account: while you keep it open.\n• Guest carts: deleted after 24 hours.\n• Verification codes: expire after 10 minutes and are deleted daily.\n• Newsletter: until you unsubscribe.\n• Security logs: as long as needed to investigate incidents."
        }
      },
      {
        h: { es: "Cómo protegemos tus datos", en: "How we protect your data" },
        p: {
          es: "Toda la web funciona con conexión cifrada (HTTPS). Las contraseñas se guardan cifradas y nunca en texto plano, los inicios de sesión usan códigos de verificación y las sesiones se cierran solas tras un rato sin actividad (30 minutos en cuentas de clientes). El acceso al panel de la tienda está limitado por roles, con doble factor y registro de actividad.",
          en: "The whole site runs over an encrypted connection (HTTPS). Passwords are stored encrypted and never in plain text, sign-ins use verification codes and sessions close automatically after a period of inactivity (30 minutes for customer accounts). Access to the store's admin panel is limited by roles, with two-factor authentication and an activity log."
        }
      },
      {
        h: { es: "Tus derechos", en: "Your rights" },
        p: {
          es: "Puedes pedir en cualquier momento acceder a tus datos, corregirlos, borrarlos, oponerte a un uso concreto o retirar tu consentimiento. Muchos de ellos puedes cambiarlos tú mismo en «Mi cuenta». Para lo demás, escríbenos y te respondemos en un plazo máximo de 15 días.",
          en: "You can ask at any time to access your data, correct it, delete it, object to a specific use or withdraw your consent. You can change much of it yourself in «My account». For anything else, write to us and we will reply within 15 days at most."
        }
      },
      {
        h: { es: "Menores", en: "Minors" },
        p: {
          es: "La tienda está dirigida a mayores de 18 años. Si eres menor, pide a un adulto que haga la compra por ti.",
          en: "The store is aimed at people over 18. If you are a minor, ask an adult to make the purchase for you."
        }
      },
      {
        h: { es: "Cambios en esta política", en: "Changes to this policy" },
        p: {
          es: "Si cambiamos algo importante, lo publicaremos aquí con la nueva fecha y, si tienes cuenta, te avisaremos por correo.",
          en: "If we change anything important, we will publish it here with the new date and, if you have an account, notify you by email."
        }
      }
    ]
  },
  {
    slug: "terminos",
    title: { es: "Términos y condiciones", en: "Terms and conditions" },
    intro: {
      es: "Las reglas de uso de la tienda: pedidos, precios, pagos, eventos, cuentas y responsabilidades.",
      en: "The rules for using the store: orders, prices, payments, events, accounts and responsibilities."
    },
    updated: UPDATED,
    sections: [
      {
        h: { es: "Aceptación", en: "Acceptance" },
        p: {
          es: "Al comprar, reservar una cita o solicitar un evento en Yahi@rte aceptas estos términos, junto con las políticas de envíos, devoluciones, privacidad y cookies.",
          en: "By buying, booking an appointment or requesting an event at Yahi@rte you accept these terms, together with the shipping, returns, privacy and cookie policies."
        }
      },
      {
        h: { es: "Productos y fotos", en: "Products and photos" },
        p: {
          es: "Las fotos son orientativas. Las flores, frutas y productos de temporada pueden variar en color, tamaño o variedad según disponibilidad; cuando falte algo, lo sustituimos por un producto de igual o mayor valor y estilo parecido. Si el cambio es importante, te consultamos antes.",
          en: "Photos are for guidance. Flowers, fruit and seasonal products may vary in colour, size or variety depending on availability; when something is missing, we replace it with a product of equal or higher value and similar style. If the change is significant, we ask you first."
        }
      },
      {
        h: { es: "Precios", en: "Prices" },
        p: {
          es: "Los precios están en dólares (USD) e incluyen la preparación. La tarifa de entrega se suma aparte y se muestra antes de pagar. El precio válido es el que calcula el sistema al confirmar el pedido; si hubiera un error evidente de precio, te avisaremos y podrás aceptar el precio correcto o cancelar sin coste.",
          en: "Prices are in US dollars (USD) and include preparation. The delivery fee is added separately and shown before payment. The valid price is the one calculated by the system when the order is confirmed; in case of an obvious pricing error, we will let you know and you can accept the correct price or cancel at no cost."
        }
      },
      {
        h: { es: "Cómo se hace un pedido", en: "How an order is placed" },
        p: {
          es: "Puedes comprar con cuenta o como invitado. Al terminar recibes un número de pedido (por ejemplo YA-2026-0001) y un enlace para seguirlo.\n[online] Si pagas por adelantado, el pedido queda confirmado cuando verificamos el pago o el comprobante. Si no recibimos el pago en el plazo indicado, podemos liberar el pedido y la fecha.\n[cash] Si pagas en efectivo, te confirmamos el pedido por correo o WhatsApp y lo pagas al recibirlo.",
          en: "You can buy with an account or as a guest. When you finish you get an order number (for example YA-2026-0001) and a link to follow it.\n[online] If you pay in advance, the order is confirmed when we verify the payment or receipt. If we do not receive payment within the stated time, we may release the order and the date.\n[cash] If you pay in cash, we confirm the order by email or WhatsApp and you pay when you receive it."
        }
      },
      {
        h: { es: "Pagos", en: "Payments" },
        p: {
          es: "Ahora aceptamos: {{pagos}}. Los métodos válidos son siempre los que aparecen al finalizar la compra.\n[cash] Si pagas en efectivo, pagas al recibir el pedido. Ten preparado el importe, mejor justo; te damos el comprobante de entrega.\n[online] En los pagos por transferencia debes subir el comprobante; lo revisamos y confirmamos el pedido. No guardamos datos de tarjetas.",
          en: "We currently accept: {{pagos}}. The valid methods are always the ones shown at checkout.\n[cash] If you pay in cash, you pay when you receive the order. Please have the amount ready, ideally exact; we give you a delivery receipt.\n[online] For transfer payments you must upload the receipt; we check it and confirm the order. We do not store card details."
        }
      },
      {
        h: { es: "Cupones y tarjetas regalo", en: "Coupons and gift cards" },
        p: {
          es: "Los cupones tienen sus propias condiciones (importe mínimo, fechas, un uso por cliente) y no se acumulan entre sí salvo que se indique. Las tarjetas regalo se canjean en el mismo campo del cupón, se descuentan del total y el saldo restante queda para otra compra. No se cambian por dinero.",
          en: "Coupons have their own conditions (minimum amount, dates, one use per customer) and cannot be combined unless stated. Gift cards are redeemed in the same field as the coupon, are deducted from the total and any remaining balance stays for another purchase. They cannot be exchanged for cash."
        }
      },
      {
        h: { es: "Eventos y decoraciones", en: "Events and decorations" },
        p: {
          es: "Tras tu solicitud te enviamos una propuesta y un presupuesto. La fecha queda reservada con el anticipo acordado y el resto se paga en uno o varios plazos antes del montaje, según el plan que te enviemos. Necesitamos acceso al lugar a la hora pactada; los cambios de última hora en el espacio o el horario pueden tener coste. El mobiliario y la decoración prestados siguen siendo nuestros y se recogen al terminar.",
          en: "After your request we send you a proposal and a quote. The date is reserved with the agreed deposit and the rest is paid in one or more instalments before setup, according to the plan we send you. We need access to the venue at the agreed time; last-minute changes to the space or schedule may have a cost. Lent furniture and decor remain ours and are collected at the end."
        }
      },
      {
        h: { es: "Citas y alquiler de kits", en: "Appointments and kit rental" },
        p: {
          es: "Puedes reservar, cambiar o cancelar tu cita desde el enlace que te enviamos. En el alquiler de kits recoges y devuelves el kit en el local en las fechas reservadas y dejas un depósito de garantía que se devuelve al entregarlo en buen estado.",
          en: "You can book, change or cancel your appointment from the link we send you. With kit rentals you pick up and return the kit at the store on the booked dates and leave a security deposit that is refunded when it is returned in good condition."
        }
      },
      {
        h: { es: "Tu cuenta", en: "Your account" },
        p: {
          es: "Eres responsable de mantener segura tu contraseña. Por tu seguridad, la sesión se cierra tras 30 minutos sin actividad y, como máximo, a las 12 horas. Podemos suspender cuentas que se usen para fraudes o abusos.",
          en: "You are responsible for keeping your password safe. For your security, the session closes after 30 minutes of inactivity and after 12 hours at most. We may suspend accounts used for fraud or abuse."
        }
      },
      {
        h: { es: "Responsabilidad", en: "Liability" },
        p: {
          es: "Hacemos todo lo posible por entregar a tiempo, pero no respondemos de retrasos por causas ajenas a nosotros (cortes de electricidad, lluvias fuertes, falta de combustible o de transporte, datos de entrega incorrectos). En esos casos te avisamos y acordamos contigo una nueva fecha o el reembolso.",
          en: "We do our best to deliver on time, but we are not responsible for delays caused by circumstances beyond our control (power cuts, heavy rain, lack of fuel or transport, incorrect delivery details). In those cases we let you know and agree a new date or a refund with you."
        }
      },
      {
        h: { es: "Propiedad intelectual", en: "Intellectual property" },
        p: {
          es: "El logo, las fotos, los diseños y los textos de esta web son de Yahi@rte o se usan con permiso. No se pueden copiar sin nuestra autorización. Podemos publicar fotos de nuestros montajes sin mostrar datos personales; si no quieres que publiquemos el tuyo, dínoslo.",
          en: "The logo, photos, designs and texts on this site belong to Yahi@rte or are used with permission. They may not be copied without our authorisation. We may publish photos of our setups without showing personal data; if you do not want us to publish yours, let us know."
        }
      },
      {
        h: { es: "Ley aplicable", en: "Governing law" },
        p: {
          es: "Estos términos se rigen por la legislación de la República de Cuba. Ante cualquier desacuerdo, primero buscaremos una solución amistosa contigo.",
          en: "These terms are governed by the laws of the Republic of Cuba. In case of any disagreement, we will first seek a friendly solution with you."
        }
      }
    ]
  },
  {
    slug: "cookies",
    title: { es: "Política de cookies", en: "Cookie policy" },
    intro: {
      es: "Qué cookies y qué almacenamiento del navegador usa la web, para qué sirve cada uno y cómo cambiar tu elección.",
      en: "Which cookies and browser storage the site uses, what each one is for and how to change your choice."
    },
    updated: UPDATED,
    sections: [
      {
        h: { es: "Qué son", en: "What they are" },
        p: {
          es: "Las cookies son pequeños archivos que la web guarda en tu navegador. También usamos el almacenamiento local del navegador (localStorage), que funciona de forma parecida pero no se envía a nuestro servidor.",
          en: "Cookies are small files the site stores in your browser. We also use the browser's local storage (localStorage), which works in a similar way but is not sent to our server."
        }
      },
      {
        h: { es: "Necesarias (siempre activas)", en: "Necessary (always on)" },
        p: {
          es: "Sin ellas la tienda no funciona, por eso no piden permiso:\n• yahi_customer_session: mantiene abierta tu sesión de cliente (máximo 12 horas).\n• yahi_customer_2fa: guarda unos minutos el paso del código de verificación.\n• NEXT_LOCALE: recuerda el idioma elegido.\n• yahi_google_state: protege el inicio de sesión con Google (dura unos minutos).\n• Las del panel de administración (solo para el equipo de la tienda).",
          en: "The store does not work without them, so they do not ask for permission:\n• yahi_customer_session: keeps your customer session open (12 hours at most).\n• yahi_customer_2fa: stores the verification code step for a few minutes.\n• NEXT_LOCALE: remembers your chosen language.\n• yahi_google_state: protects Google sign-in (lasts a few minutes).\n• The admin panel ones (only for the store team)."
        }
      },
      {
        h: { es: "Almacenamiento en tu navegador", en: "Storage in your browser" },
        p: {
          es: "• Carrito: los productos que añades (si no tienes cuenta, se vacía a las 24 horas).\n• Favoritos y fechas especiales: se guardan en tu navegador y, si entras en tu cuenta, también en ella.\n• Tus últimos pedidos, para encontrarlos rápido.\n• La zona de entrega elegida, el modo claro u oscuro y tu elección sobre las cookies.\n\nAdemás, la web guarda una copia de las páginas que visitas para que funcione sin conexión. Puedes borrarlo todo desde los ajustes de tu navegador.",
          en: "• Cart: the products you add (without an account, it empties after 24 hours).\n• Favourites and special dates: saved in your browser and, if you sign in, in your account too.\n• Your latest orders, to find them quickly.\n• The chosen delivery area, light or dark mode and your cookie choice.\n\nThe site also keeps a copy of the pages you visit so it works offline. You can delete all of it from your browser settings."
        }
      },
      {
        h: { es: "Analítica (solo con tu permiso)", en: "Analytics (only with your permission)" },
        p: {
          es: "Si pulsas «Aceptar» en el aviso de cookies, cargamos Google Analytics para saber cuántas personas nos visitan y qué páginas les interesan. Usa cookies como _ga y _ga_*, que duran hasta 2 años. Si pulsas «Rechazar», no se carga nada de analítica.",
          en: "If you click «Accept» on the cookie notice, we load Google Analytics to learn how many people visit and which pages interest them. It uses cookies such as _ga and _ga_*, which last up to 2 years. If you click «Decline», no analytics is loaded."
        }
      },
      {
        h: { es: "Servicios de terceros", en: "Third-party services" },
        p: {
          es: "Algunas páginas muestran contenido de otros servicios, como el mapa de OpenStreetMap o el botón de WhatsApp. Al usarlos, esos servicios pueden aplicar sus propias cookies según sus políticas.",
          en: "Some pages show content from other services, such as the OpenStreetMap map or the WhatsApp button. When you use them, those services may apply their own cookies under their policies."
        }
      },
      {
        h: { es: "Cómo cambiar tu elección", en: "How to change your choice" },
        p: {
          es: "Puedes borrar las cookies y los datos del sitio desde los ajustes de tu navegador; al volver a entrar verás de nuevo el aviso y podrás elegir otra vez. Si borras las cookies necesarias, se cerrará tu sesión y se vaciará el carrito.",
          en: "You can delete cookies and site data from your browser settings; when you come back you will see the notice again and can choose again. If you delete the necessary cookies, you will be signed out and the cart will be emptied."
        }
      }
    ]
  }
];
