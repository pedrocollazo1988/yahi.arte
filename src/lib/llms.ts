import { getStoreOptions, methodsText } from "@/lib/store-options";
import { site } from "@/lib/site";
import { getDeliveryOptions } from "@/lib/delivery";
import { getStoreProducts } from "@/lib/store";
import { getStoreServices, getStoreCombos } from "@/lib/content-store";

const pages = [
  ["/es", "Inicio"],
  ["/es/catalogo", "Catálogo de regalos"],
  ["/es/combos", "Combos en niveles Esencial, Especial y Premium"],
  ["/es/servicios", "Decoración de bodas, quinceañeros, cumpleaños y otros eventos"],
  ["/es/portafolio", "Galería de eventos realizados"],
  ["/es/regalo-ideal", "Buscador guiado de regalos"],
  ["/es/solicitar-evento", "Solicitud de presupuesto para un evento"],
  ["/es/faq", "Preguntas frecuentes"],
  ["/es/sobre", "Sobre la marca"],
  ["/en", "English version"]
];

const placeholder = (value: string) => /5555|\[|placeholder/i.test(value);

function contact() {
  const lines = [`Correo: ${site.email}`, `Teléfono: ${site.phone}`, ...(site.phone2 ? [`Otro teléfono: ${site.phone2}`] : [])];
  if (!placeholder(site.whatsapp)) lines.push(`WhatsApp: +${site.whatsapp.replace(/^\+/, "")}`);
  lines.push(`Ubicación: ${site.address}`, `Horario: ${site.hours.es}`);
  return lines.join("\n");
}

export function llmsSummary() {
  return `# ${site.name} Decoración & Eventos

> Tienda online de regalos, combos y decoración de eventos hechos a mano en Cuba, con sede en ${site.locality}. Se puede comprar desde Cuba o desde el exterior para entregar a familiares en Cuba.

Sitio: ${site.url}
Idiomas: español (${site.url}/es) e inglés (${site.url}/en)
Información completa: ${site.url}/llms-full.txt

## Páginas principales
${pages.map(([path, label]) => `- [${label}](${site.url}${path})`).join("\n")}

## Contacto
${contact()}
`;
}

export async function llmsFull() {
  const [products, services, combos, delivery, pay] = await Promise.all([getStoreProducts(), getStoreServices(), getStoreCombos(), getDeliveryOptions(), getStoreOptions()]);
  const zones = [
    ...(delivery.pickup ? [`- Recogida gratis en el local: ${delivery.pickup.address} (${delivery.pickup.hours})`] : []),
    ...delivery.zones.map((z) => `- Envío a ${z.municipality} (${z.province}): $${z.fee} USD, ${z.days} ${z.days === 1 ? "día" : "días"}`)
  ].join("\n");
  return `${llmsSummary()}
## Entrega
Formas de entrega activas (el precio exacto sale en el carrito):
${zones}

## Pagos
Métodos de pago activos: ${methodsText(pay, "es")}. Todos los precios están en USD; el equivalente en CUP se calcula con la tasa del día que fija la tienda.${pay.online ? " En los pagos por transferencia el cliente sube el comprobante y la tienda lo confirma a mano. La web no guarda datos de tarjetas." : " Se paga en efectivo al recibir el pedido."}

## Productos (${products.length})
${products.map((p) => `- [${p.name.es}](${site.url}/es/producto/${p.slug}): $${p.price} USD. ${p.short.es}`).join("\n")}

## Combos
${combos.map((c) => `- ${c.name.es}: Esencial $${c.prices.essential}, Especial $${c.prices.special}, Premium $${c.prices.premium} USD. ${c.description.es}`).join("\n")}

## Decoración de eventos
${services.map((s) => `- [${s.name.es}](${site.url}/es/servicios/${s.slug}): desde $${s.priceFrom} USD. ${s.short.es}`).join("\n")}

Para pedir un presupuesto: ${site.url}/es/solicitar-evento
`;
}
