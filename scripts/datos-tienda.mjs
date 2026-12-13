// Datos iniciales de la tienda al desplegar (compra como invitado, entregas en Artemisa y citas).
// Es idempotente: cada bloque se marca en AuditLog y no se repite, así que lo que Pedro cambie
// después en el panel (activar otras zonas, editar tipos de cita, etc.) no se pisa.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const MARCA = "datos-tienda";

async function hecho(accion) {
  return Boolean(await prisma.auditLog.findFirst({ where: { module: MARCA, action: accion } }));
}
async function marcar(accion, after) {
  await prisma.auditLog.create({ data: { actorEmail: "sistema@build", module: MARCA, action: accion, after: after ?? undefined } });
  console.log(`[datos-tienda] ${accion}`);
}

try {
  // 1) Pedro (10 dic 2026): por ahora solo envíos en el municipio Artemisa. Las demás zonas se desactivan una vez.
  if (!(await hecho("zonas-artemisa-v1"))) {
    const provincia = await prisma.province.findUnique({ where: { slug: "artemisa" }, include: { municipalities: true } });
    const municipio = provincia?.municipalities.find((m) => m.slug === "artemisa");
    if (provincia && municipio) {
      const zona = await prisma.zone.findFirst({ where: { municipalityId: municipio.id } });
      const datos = { provinceId: provincia.id, municipalityId: municipio.id, shippingFeeUsd: 5, estimatedDays: 2, active: true, disabledUntil: null };
      const artemisa = zona
        ? await prisma.zone.update({ where: { id: zona.id }, data: datos })
        : await prisma.zone.create({ data: { ...datos, name: "Entrega estándar" } });
      const apagadas = await prisma.zone.updateMany({ where: { id: { not: artemisa.id }, active: true }, data: { active: false } });
      await marcar("zonas-artemisa-v1", { zona: artemisa.id, desactivadas: apagadas.count });
    } else {
      console.log("[datos-tienda] falta la provincia o el municipio Artemisa; se reintentará en el próximo build");
    }
  }

  // 2) Punto de recogida en el local.
  if (!(await hecho("recogida-v1"))) {
    if ((await prisma.pickupLocation.count({ where: { active: true } })) === 0) {
      const negocio = await prisma.setting.findUnique({ where: { key: "business" } });
      const direccion = (negocio?.value && typeof negocio.value === "object" && negocio.value.address) || "Artemisa, Cuba";
      await prisma.pickupLocation.create({ data: { name: "Local de Yahi@rte en Artemisa", address: String(direccion), hours: "Lun a sáb, 9:00 – 18:00", active: true } });
    }
    await marcar("recogida-v1");
  }

  // 3) Días cerrados que antes estaban escritos en el código (src/data/zones.ts).
  if (!(await hecho("cierres-v1"))) {
    const dias = [["2026-12-25", "Navidad"], ["2026-12-31", "Fin de año"], ["2027-01-01", "Año nuevo"], ["2027-02-14", "San Valentín"]];
    for (const [dia, motivo] of dias) {
      const date = new Date(`${dia}T17:00:00Z`); // mediodía en Cuba
      await prisma.blockedDate.upsert({ where: { date }, update: {}, create: { date, reason: motivo, type: "general" } });
    }
    await marcar("cierres-v1");
  }

  // 4) Cupón de primera compra que anuncia la cabecera (HOLA5).
  if (!(await hecho("cupon-hola5-v1"))) {
    const existe = await prisma.coupon.findUnique({ where: { code: "HOLA5" } });
    if (!existe) {
      const desde = new Date();
      const hasta = new Date(desde.getTime() + 5 * 365 * 86_400_000);
      await prisma.coupon.create({ data: { code: "HOLA5", type: "percentage", value: 5, validFrom: desde, validTo: hasta, firstPurchaseOnly: true, maxUsesPerCustomer: 1, active: true } });
    }
    await marcar("cupon-hola5-v1");
  }

  // 5) Tipos de cita y kits de ejemplo (los kits quedan inactivos hasta poner precio y foto).
  if (!(await hecho("citas-v1"))) {
    const tipos = [
      { slug: "asesoria-decoracion", nameEs: "Asesoría de decoración", nameEn: "Decoration consultation", descriptionEs: "Cuéntanos tu idea y te proponemos colores, flores y montaje con presupuesto.", descriptionEn: "Tell us your idea and we will suggest colors, flowers and setup with a quote.", mode: "slot", durationMin: 45, bufferMin: 15, capacityPerDay: 6, autoConfirm: false, position: 1 },
      { slug: "visita-local", nameEs: "Visita al local", nameEn: "Store visit", descriptionEs: "Ven a ver piezas, cajas y muestras con calma.", descriptionEn: "Come and see pieces, boxes and samples.", mode: "slot", durationMin: 30, bufferMin: 0, capacityPerDay: 8, autoConfirm: true, position: 2 },
      { slug: "aparta-tu-fecha", nameEs: "Aparta tu fecha (evento)", nameEn: "Hold your date (event)", descriptionEs: "Reserva el día de tu evento. Te contactamos para el presupuesto y la seña.", descriptionEn: "Book your event day. We will contact you for the quote and deposit.", mode: "day", durationMin: 60, bufferMin: 0, capacityPerDay: 1, autoConfirm: false, position: 3 },
      { slug: "alquiler-decoracion", nameEs: "Alquiler de decoración", nameEn: "Decoration rental", descriptionEs: "Kits «Decora tú mismo» por días.", descriptionEn: "Do-it-yourself decoration kits by the day.", mode: "day", durationMin: 60, bufferMin: 0, capacityPerDay: 50, autoConfirm: false, position: 9 }
    ];
    for (const tipo of tipos) await prisma.appointmentType.upsert({ where: { slug: tipo.slug }, update: {}, create: tipo });
    const kits = [
      { slug: "kit-mesa-dulce", nameEs: "Kit mesa dulce", nameEn: "Sweet table kit", descriptionEs: "Todo para montar una mesa de dulces bonita en casa.", includesEs: "Mantel y camino de mesa\nBases y bandejas\nLetrero personalizable\nGuirnalda de fondo", position: 1 },
      { slug: "kit-cumpleanos", nameEs: "Kit cumpleaños", nameEn: "Birthday kit", descriptionEs: "Fondo, números y detalles para la foto del cumpleaños.", includesEs: "Panel de fondo\nNúmeros grandes\nArco de globos (globos aparte)\nCentros de mesa", position: 2 }
    ];
    for (const kit of kits) await prisma.rentalKit.upsert({ where: { slug: kit.slug }, update: {}, create: { ...kit, priceUsd: 0, depositUsd: 0, quantity: 1, active: false } });
    await marcar("citas-v1");
  }

  // 6) Pedro (11 dic 2026): por ahora solo pago en efectivo (contra entrega a domicilio o al recoger en el local,
  //    que sigue habilitada). Las demás pasarelas (Transfermóvil, EnZona, Zelle, Tropipay, cripto…) se ocultan UNA vez;
  //    su código sigue ahí y se vuelven a activar en Panel → Configuración → Pagos y entrega.
  if (!(await hecho("pagos-solo-efectivo-v1"))) {
    const efectivo = await prisma.paymentMethod.upsert({
      where: { key: "cash" },
      update: { active: true },
      create: { key: "cash", nameEs: "Efectivo contra entrega", nameEn: "Cash on delivery", instructions: "Paga en efectivo al recibir.", active: true, position: 0 }
    });
    const enLocal = await prisma.paymentMethod.upsert({
      where: { key: "cash_store" },
      update: { active: true },
      create: { key: "cash_store", nameEs: "Efectivo en el local", nameEn: "Cash at store", instructions: "Paga en efectivo al recoger.", active: true, position: 1 }
    });
    const efectivos = [efectivo.id, enLocal.id];
    const antes = await prisma.paymentMethod.findMany({ where: { active: true, id: { notIn: efectivos } }, select: { key: true } });
    await prisma.paymentMethod.updateMany({ where: { id: { notIn: efectivos } }, data: { active: false } });

    // Textos de preguntas frecuentes y franja de garantías guardados en la base: solo se cambian si siguen
    // siendo los de fábrica (si Pedro los editó en Contenido, se respetan).
    const FAQ_PAGOS = [
      ["Aceptamos Tropipay, Transfermóvil, EnZona, Zelle y efectivo contra entrega. Puedes subir tu comprobante y lo confirmamos manualmente.", "Ahora aceptamos: {{pagos}}.\n[online] Si pagas por transferencia, sube tu comprobante y lo confirmamos manualmente.\n[!online] Pagas en efectivo al recibir tu pedido, sin adelantar nada."],
      ["We accept Tropipay, Transfermóvil, EnZona, Zelle and cash on delivery. You can upload your receipt and we confirm it manually.", "We currently accept: {{pagos}}.\n[online] If you pay by transfer, upload your receipt and we confirm it manually.\n[!online] You pay cash when you receive your order, nothing in advance."],
      ["Por ahora entregamos a domicilio en el municipio Artemisa y puedes recoger gratis en nuestro local de Artemisa. La tarifa y la fecha se muestran en el carrito y al pagar.", "Por ahora entregamos a domicilio en el municipio Artemisa.\n[pickup] También puedes recoger gratis en nuestro local de Artemisa.\nLa tarifa y la fecha se muestran en el carrito y al pagar."],
      ["For now we deliver to homes in the municipality of Artemisa, and you can pick up for free at our store in Artemisa. The fee and date are shown in the cart and at checkout.", "For now we deliver to homes in the municipality of Artemisa.\n[pickup] You can also pick up for free at our store in Artemisa.\nThe fee and date are shown in the cart and at checkout."],
      ["Puedes elegir entrega a domicilio o recogida en el local. Te avisamos cuando el pedido esté listo.", "[pickup] Puedes elegir entrega a domicilio o recogida en el local. Te avisamos cuando el pedido esté listo.\n[!pickup] Te lo llevamos a domicilio el día y en la franja que elijas. Te avisamos cuando salga hacia ti."],
      ["You can choose home delivery or pickup at the studio. We notify you when the order is ready.", "[pickup] You can choose home delivery or pickup at the studio. We notify you when the order is ready.\n[!pickup] We deliver it to your door on the day and time slot you choose. We let you know when it is on its way."],
    ];
    const cambio = new Map(FAQ_PAGOS);
    let textos = 0;
    const faq = await prisma.siteSection.findUnique({ where: { pageKey_sectionKey: { pageKey: "faq", sectionKey: "list" } } });
    if (faq && Array.isArray(faq.settings?.items)) {
      const items = faq.settings.items.map((item) => {
        const aEs = cambio.get(item.aEs) ?? item.aEs;
        const aEn = cambio.get(item.aEn) ?? item.aEn;
        if (aEs !== item.aEs || aEn !== item.aEn) textos++;
        return { ...item, aEs, aEn };
      });
      await prisma.siteSection.update({ where: { id: faq.id }, data: { settings: { ...faq.settings, items } } });
    }
    const franja = await prisma.siteSection.findUnique({ where: { pageKey_sectionKey: { pageKey: "home", sectionKey: "trust" } } });
    if (franja && Array.isArray(franja.settings?.items)) {
      const items = franja.settings.items.map((item) => {
        if (item.textEs !== "Pagos locales y manuales") return item;
        textos++;
        return { ...item, textEs: "{{pago-corto}}", textEn: "{{pago-corto}}" };
      });
      await prisma.siteSection.update({ where: { id: franja.id }, data: { settings: { ...franja.settings, items } } });
    }
    // Textos de zona (portada y «Sobre nosotros») y etiquetas «envío y recogida» de las cifras.
    const ZONA = new Map([
      ["Envío a domicilio en Artemisa o recogida gratis en el local.", "[pickup] Envío a domicilio en Artemisa o recogida gratis en el local.\n[!pickup] Envío a domicilio en todo el municipio Artemisa."],
      ["Home delivery in Artemisa or free pickup at the store.", "[pickup] Home delivery in Artemisa or free pickup at the store.\n[!pickup] Home delivery across the municipality of Artemisa."],
      ["Por ahora entregamos a domicilio en el municipio Artemisa y puedes recoger gratis en nuestro local de Artemisa. La tarifa y la fecha se muestran en el carrito y al pagar.", "Por ahora entregamos a domicilio en el municipio Artemisa.\n[pickup] También puedes recoger gratis en nuestro local de Artemisa.\nLa tarifa y la fecha se muestran en el carrito y al pagar."],
      ["For now we deliver to homes in the municipality of Artemisa, and you can pick up for free at our store in Artemisa. The fee and date are shown in the cart and at checkout.", "For now we deliver to homes in the municipality of Artemisa.\n[pickup] You can also pick up for free at our store in Artemisa.\nThe fee and date are shown in the cart and at checkout."],
      ["envío y recogida", "zona de entrega"],
      ["delivery and pickup", "delivery area"]
    ]);
    const cambiar = (valor) => {
      if (typeof valor === "string") return ZONA.has(valor) ? (textos++, ZONA.get(valor)) : valor;
      if (Array.isArray(valor)) return valor.map(cambiar);
      if (valor && typeof valor === "object") return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, cambiar(v)]));
      return valor;
    };
    for (const seccion of await prisma.siteSection.findMany({ where: { OR: [{ pageKey: "home" }, { pageKey: "about" }] } })) {
      const data = { textEs: cambiar(seccion.textEs), textEn: cambiar(seccion.textEn), settings: seccion.settings == null ? undefined : cambiar(seccion.settings) };
      if (JSON.stringify(data.settings) !== JSON.stringify(seccion.settings ?? undefined) || data.textEs !== seccion.textEs || data.textEn !== seccion.textEn) {
        await prisma.siteSection.update({ where: { id: seccion.id }, data });
      }
    }
    await marcar("pagos-solo-efectivo-v1", { ocultados: antes.map((m) => m.key), textos });
  }

  // 7) Pedro (12 dic 2026): en Servicios solo Quinces, Cumpleaños, Baby shower, Sorpresa y Catering.
  //    Los demás se ocultan (no se borran) y los nuevos se crean con precio 0 = «a consultar».
  if (!(await hecho("servicios-v1"))) {
    const lista = [
      { slug: "quinceaneros", nameEs: "Quinces", nameEn: "Quinceañeras", shortEs: "Una fiesta de 15 con identidad propia.", shortEn: "A fifteenth birthday with its own identity.", descriptionEs: "Creamos un concepto visual para tus 15: backdrop, mesa dulce, globos, flores y mobiliario. Cada detalle pensado para las fotos y para ti.", descriptionEn: "We create a visual concept for your fifteenth: backdrop, dessert table, balloons, flowers and furniture.", includes: ["Concepto y paleta de color", "Backdrop y globos", "Mesa dulce", "Mobiliario y montaje"], priceFromUsd: 280, icon: "crown", tone: "champagne" },
      { slug: "cumpleanos", nameEs: "Cumpleaños", nameEn: "Birthdays", shortEs: "Celebraciones para todas las edades.", shortEn: "Celebrations for every age.", descriptionEs: "Desde una mesa temática infantil hasta una cena íntima de adultos. Adaptamos la decoración al espacio y al presupuesto.", descriptionEn: "From a themed kids' table to an intimate adults' dinner.", includes: ["Temática y decoración", "Globos y backdrop", "Mesa principal", "Montaje"], priceFromUsd: 150, icon: "cake", tone: "sage" },
      { slug: "baby-shower", nameEs: "Baby shower", nameEn: "Baby shower", shortEs: "Dulzura y delicadeza para recibir una vida.", shortEn: "Sweetness and delicacy to welcome a life.", descriptionEs: "Decoración suave y elegante para tu baby shower: arco de globos, mesa de regalos, flores y recuerdos personalizados.", descriptionEn: "Soft, elegant decor for your baby shower: balloon arch, gift table, flowers and personalised favours.", includes: ["Arco de globos", "Mesa de regalos", "Flores y detalles", "Recuerdos"], priceFromUsd: 180, icon: "baby", tone: "blush", copiaDe: "bautizos-y-baby-showers" },
      { slug: "sorpresa", nameEs: "Sorpresa", nameEn: "Surprise", shortEs: "Llevamos la sorpresa hasta su puerta.", shortEn: "We bring the surprise to their door.", descriptionEs: "Organizamos una sorpresa a la medida: decoración del espacio, globos, flores, regalo y el momento de la entrega coordinado contigo, aunque estés fuera de Cuba.", descriptionEn: "A tailor-made surprise: room decor, balloons, flowers, a gift and the delivery moment coordinated with you, even from abroad.", includes: ["Idea y guion de la sorpresa", "Decoración del espacio", "Regalo o detalle", "Foto o vídeo de la entrega"], priceFromUsd: 0, icon: "gift", tone: "rose" },
      { slug: "catering", nameEs: "Catering", nameEn: "Catering", shortEs: "Mesa dulce, picaditas y bebidas para tu fiesta.", shortEn: "Dessert table, finger food and drinks for your party.", descriptionEs: "Preparamos el catering de tu celebración: mesa dulce, cake, picaditas, bocaditos y bebidas, servidos con la misma decoración del evento.", descriptionEn: "We cater your celebration: dessert table, cake, finger food and drinks.", includes: ["Menú a tu medida", "Mesa dulce y cake", "Picaditas y bebidas", "Servicio y montaje"], priceFromUsd: 0, icon: "coffee", tone: "sand" }
    ];
    const slugs = lista.map((item) => item.slug);
    const ocultos = await prisma.service.updateMany({ where: { slug: { notIn: slugs } }, data: { visible: false } });
    for (const [posicion, { copiaDe, ...item }] of lista.entries()) {
      const existe = await prisma.service.findUnique({ where: { slug: item.slug } });
      if (existe) {
        await prisma.service.update({ where: { slug: item.slug }, data: { visible: true, position: posicion, ...(item.slug === "quinceaneros" ? { nameEs: item.nameEs } : {}) } });
        continue;
      }
      const origen = copiaDe ? await prisma.service.findUnique({ where: { slug: copiaDe } }) : null;
      await prisma.service.create({ data: { ...item, imageUrl: origen?.imageUrl ?? null, position: posicion, visible: true } });
    }
    await marcar("servicios-v1", { ocultos: ocultos.count, visibles: slugs });
  }

  // 8) Pedro (13 dic 2026): entregas en TODA la provincia de Artemisa (sus 11 municipios).
  //    Las zonas que ya existan se activan con su tarifa; las que falten se crean con una tarifa por distancia
  //    al local (se cambia en Panel → Configuración → Geografía). Y los textos de fábrica pasan de «municipio» a «provincia».
  if (!(await hecho("zonas-provincia-artemisa-v1"))) {
    const provincia = await prisma.province.findUnique({ where: { slug: "artemisa" }, include: { municipalities: true } });
    if (provincia) {
      const TARIFA = { artemisa: [5, 2], guanajay: [8, 2], alquizar: [8, 2], candelaria: [8, 3], caimito: [8, 3], mariel: [8, 3], "guira-de-melena": [8, 3], "san-antonio-de-los-banos": [10, 3], bauta: [10, 3], "san-cristobal": [10, 3], "bahia-honda": [15, 4] };
      const norm = (v) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      let activadas = 0, creadas = 0;
      for (const municipio of provincia.municipalities) {
        const zonas = await prisma.zone.findMany({ where: { municipalityId: municipio.id } });
        if (zonas.length) {
          const r = await prisma.zone.updateMany({ where: { municipalityId: municipio.id }, data: { active: true, disabledUntil: null } });
          activadas += r.count;
          continue;
        }
        const [fee, dias] = TARIFA[municipio.slug] ?? TARIFA[norm(municipio.name)] ?? [10, 3];
        await prisma.zone.create({ data: { provinceId: provincia.id, municipalityId: municipio.id, name: "Entrega estándar", shippingFeeUsd: fee, estimatedDays: dias, active: true } });
        creadas++;
      }
      const TEXTOS = [
      ["dentro del municipio Artemisa", "dentro de la provincia de Artemisa (sus 11 municipios)"],
      ["en todo el municipio Artemisa", "en toda la provincia de Artemisa"],
      ["en el municipio Artemisa", "en toda la provincia de Artemisa"],
      ["Envío a domicilio en Artemisa o", "Envío a domicilio en toda la provincia de Artemisa o"],
      ["across the municipality of Artemisa", "across Artemisa province"],
      ["in the municipality of Artemisa", "across Artemisa province"],
      ["Home delivery in Artemisa or", "Home delivery across Artemisa province or"]
      ];
      let textos = 0;
      const cambiar = (valor) => {
        if (typeof valor === "string") { let s = valor; for (const [a, b] of TEXTOS) s = s.split(a).join(b); if (s !== valor) textos++; return s; }
        if (Array.isArray(valor)) return valor.map(cambiar);
        if (valor && typeof valor === "object") return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, cambiar(v)]));
        return valor;
      };
      for (const seccion of await prisma.siteSection.findMany()) {
        const data = { textEs: cambiar(seccion.textEs), textEn: cambiar(seccion.textEn), settings: seccion.settings == null ? undefined : cambiar(seccion.settings) };
        if (JSON.stringify(data.settings) !== JSON.stringify(seccion.settings ?? undefined) || data.textEs !== seccion.textEs || data.textEn !== seccion.textEn) {
          await prisma.siteSection.update({ where: { id: seccion.id }, data });
        }
      }
      await marcar("zonas-provincia-artemisa-v1", { activadas, creadas, textos });
    } else {
      console.log("[datos-tienda] falta la provincia Artemisa; se reintentará en el próximo build");
    }
  }
} catch (e) {
  console.error("[datos-tienda] no se aplicó:", e.message);
} finally {
  await prisma.$disconnect();
}
