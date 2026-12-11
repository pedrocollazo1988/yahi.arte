import type { Metadata } from "next";
import { isLocale, type Locale } from "@/lib/i18n";
import { buildMetadata, jsonLdFaq } from "@/lib/seo";
import { site } from "@/lib/site";
import { Container } from "@/components/ui";
import { PageIntro } from "@/components/page-intro";
import { JsonLd } from "@/components/json-ld";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const loc = isLocale(locale) ? locale : "es";
  return buildMetadata({
    title: loc === "es" ? "Tarjeta regalo y bonos de decoración" : "Gift cards and decoration vouchers",
    description: loc === "es"
      ? "Regala saldo para la tienda o un bono para la decoración de un evento en Artemisa. Llega por correo con un código y se canjea en el carrito."
      : "Give store credit or a voucher towards event decoration in Artemisa. It arrives by email with a code redeemed in the cart.",
    locale: loc,
    path: `/${loc}/tarjeta-regalo`
  });
}

const AMOUNTS = [15, 25, 50, 100];

export default async function GiftCardPage({ params }: { params: Params }) {
  const { locale: raw } = await params;
  const locale = (isLocale(raw) ? raw : "es") as Locale;
  const es = locale === "es";
  const wa = (amount: number | string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(es ? `Hola, quiero una tarjeta regalo de Yahi@rte de ${amount} USD. Es para: (nombre y correo de quien la recibe).` : `Hi, I'd like a Yahi@rte gift card of ${amount} USD. It's for: (recipient name and email).`)}`;
  const faqs = es
    ? [
        { q: "¿Cómo llega la tarjeta?", a: "Cuando confirmamos el pago, enviamos un correo a quien la recibe con el código y tu mensaje." },
        { q: "¿Cómo se usa?", a: "Se escribe el código en el carrito, en el campo «Cupón o tarjeta regalo». Si la compra cuesta menos, el saldo que sobra queda para otra vez." },
        { q: "¿Sirve para la decoración de un evento?", a: "Sí, como bono de anticipo: lo descontamos del presupuesto de la decoración." }
      ]
    : [
        { q: "How does the card arrive?", a: "Once we confirm payment, we email the recipient the code and your message." },
        { q: "How is it used?", a: "Enter the code in the cart, in the “Coupon or gift card” field. Any remaining balance stays for next time." },
        { q: "Can it pay for event decoration?", a: "Yes, as a deposit voucher deducted from the decoration quote." }
      ];
  return (
    <>
      <JsonLd data={jsonLdFaq(faqs)} />
      <PageIntro
        locale={locale}
        eyebrow={es ? "Regala a distancia" : "Give from afar"}
        title={es ? "Tarjeta regalo" : "Gift card"}
        text={es ? "Si no sabes qué elegir, regala saldo para la tienda o un bono para decorar su próxima fiesta. Se paga como cualquier pedido (también desde el exterior) y llega por correo con un código." : "Not sure what to choose? Give store credit or a voucher for their next party's decoration. Pay as with any order (also from abroad); it arrives by email with a code."}
        breadcrumb={[{ label: es ? "Tarjeta regalo" : "Gift card" }]}
        compact
      />
      <Container className="pb-16 pt-8">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {AMOUNTS.map((amount) => (
            <a key={amount} href={wa(amount)} target="_blank" rel="noopener noreferrer" className="tarjeta-rosa flex min-h-32 flex-col justify-between rounded-card border border-line bg-paper p-5 shadow-card transition dark:border-ivory/10 dark:bg-night-raised">
              <span className="font-script text-2xl text-primary dark:text-champagne">Yahi@rte</span>
              <span className="font-serif text-3xl text-ink dark:text-ivory">{amount} USD</span>
              <span className="text-xs font-semibold text-primary-dark dark:text-champagne">{es ? "Pedir por WhatsApp" : "Order on WhatsApp"}</span>
            </a>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted">{es ? "¿Otro importe? " : "Another amount? "}<a className="font-semibold text-primary-dark underline underline-offset-2 dark:text-champagne" href={wa(es ? "otro importe" : "another amount")} target="_blank" rel="noopener noreferrer">{es ? "Escríbenos" : "Message us"}</a>.</p>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {faqs.map((f) => (
            <div key={f.q} className="rounded-card border border-line bg-paper p-5 dark:border-ivory/10 dark:bg-night-raised">
              <h2 className="font-serif text-lg text-ink dark:text-ivory">{f.q}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
            </div>
          ))}
        </div>
      </Container>
    </>
  );
}
