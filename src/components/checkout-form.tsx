"use client";

import { Camera, Check, Lock, MapPin, Store, UserRound } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useStore } from "@/components/store-provider";
import { useCustomer } from "@/components/customer-provider";
import { ButtonLink } from "@/components/ui";
import { CheckoutSteps } from "@/components/checkout-steps";
import { CartThumb, useCartThumbs } from "@/components/cart-thumb";
import { COUPON_KEY, cartPayload, useCartQuote } from "@/components/use-cart-quote";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn, formatPrice } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { checkoutSchema, isEmailText, issuesToErrors, type FieldErrors } from "@/lib/validation";

type Method = { key: string; name: string; instructions: string };
type Account = { email: string; name: string; phone: string } | null;

const MAX_FILE = 3.5 * 1024 * 1024;
const FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif", "application/pdf"];

export function CheckoutForm({ locale, account, methods, deposit = 0 }: { locale: Locale; account: Account; methods: Method[]; deposit?: number }) {
  const es = locale === "es";
  const { cart, clear, addOrder, mounted, cartToken } = useStore();
  const thumbOf = useCartThumbs(cart);
  const { authenticated, openAuth } = useCustomer();
  const [orderType, setOrderType] = useState<"forMe" | "forGift" | "fromAbroad">("forMe");
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">("pickup");
  const [zoneId, setZoneId] = useState("");
  const [payment, setPayment] = useState(methods[0]?.key ?? "");
  const [receipt, setReceipt] = useState<File | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [result, setResult] = useState<{ code: string; token: string; guest: boolean } | null>(null);
  const [formError, setFormError] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [coupon, setCoupon] = useState("");
  const [wantsPhoto, setWantsPhoto] = useState(true);
  const [terms, setTerms] = useState(false);
  const [reminder, setReminder] = useState(true);
  const [payDeposit, setPayDeposit] = useState(false);
  const [form, setForm] = useState({ name: account?.name ?? "", email: account?.email ?? "", phone: account?.phone ?? "", idCard: "", address: "", date: "", slot: "", notes: "", cardMessage: "", recipientName: "", recipientPhone: "" });
  const topRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setCoupon(window.localStorage.getItem(COUPON_KEY) ?? ""); }, []);

  const { quote, loading } = useCartQuote(cart, { locale, coupon: coupon || undefined, fulfillment, zoneId: zoneId || undefined, email: isEmailText(form.email) ? form.email : undefined, enabled: mounted && cart.length > 0 && status !== "done" });
  const delivery = quote?.delivery;

  // Si solo hay recogida o solo una zona, se elige sola.
  useEffect(() => {
    if (!delivery) return;
    if (!delivery.pickup && fulfillment === "pickup" && delivery.zones.length) setFulfillment("delivery");
    if (delivery.zones.length === 1 && !zoneId) setZoneId(delivery.zones[0].id);
  }, [delivery, fulfillment, zoneId]);

  const visibleMethods = useMemo(() => methods.filter((method) => !(method.key === "cash" && fulfillment === "pickup") && !(method.key === "cash_store" && fulfillment === "delivery")), [methods, fulfillment]);
  useEffect(() => {
    if (visibleMethods.length && !visibleMethods.some((method) => method.key === payment)) setPayment(visibleMethods[0].key);
  }, [visibleMethods, payment]);

  // Carrito abandonado: si el invitado deja su correo y acepta el recordatorio, el carrito se guarda 24 h en el servidor.
  useEffect(() => {
    if (authenticated || !reminder || !isEmailText(form.email) || cart.length === 0) return;
    const timer = window.setTimeout(() => {
      void fetch("/api/cart/guest", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: cartToken, email: form.email, name: form.name, items: cartPayload(cart), consent: true, locale }) }).catch(() => undefined);
    }, 1200);
    return () => window.clearTimeout(timer);
  }, [authenticated, reminder, form.email, form.name, cart, cartToken, locale]);

  const set = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const rules = { earliest: quote?.earliest ?? "", blocked: delivery?.blocked ?? [], requireSlot: (delivery?.slots.length ?? 0) > 0 };
  const values = () => ({
    name: form.name, email: form.email, phone: form.phone, idCard: form.idCard, deposit: deposit > 0 && payDeposit, fulfillment, zoneId: fulfillment === "delivery" ? zoneId : undefined,
    address: form.address || undefined, date: form.date, slot: form.slot || undefined, orderType,
    recipientName: form.recipientName || undefined, recipientPhone: form.recipientPhone || undefined,
    cardMessage: form.cardMessage || undefined, notes: form.notes || undefined, payment, terms
  });

  function validateField(key: string) {
    if (!quote) return;
    const parsed = checkoutSchema(locale, rules).safeParse(values());
    const found = parsed.success ? undefined : issuesToErrors(parsed.error)[key];
    setErrors((current) => ({ ...current, [key]: found }));
  }

  function focusFirstError(found: FieldErrors) {
    const first = Object.keys(found).find((key) => found[key]);
    if (!first) return;
    const el = document.querySelector<HTMLElement>(`[data-field="${first}"]`);
    el?.focus();
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "sending" || !quote) return;
    setFormError("");
    const parsed = checkoutSchema(locale, rules).safeParse(values());
    const found: FieldErrors = parsed.success ? {} : issuesToErrors(parsed.error);
    if (receipt && (receipt.size > MAX_FILE || !FILE_TYPES.includes(receipt.type))) found.receipt = es ? "Sube una imagen (JPG, PNG o WEBP) o un PDF de hasta 3,5 MB." : "Upload an image (JPG, PNG or WEBP) or a PDF up to 3.5 MB.";
    if (quote.issues.length) found.form = es ? "Revisa el carrito: algunos productos cambiaron." : "Check your cart: some products changed.";
    if (Object.values(found).some(Boolean)) {
      setErrors(found);
      if (found.form) setFormError(found.form);
      focusFirstError(found);
      return;
    }
    setStatus("sending");
    track("begin_checkout", { value: quote.total, currency: "USD", items: cart.length });
    const notes = [form.notes, orderType === "fromAbroad" && wantsPhoto ? (es ? "Quiere foto de la entrega" : "Wants a delivery photo") : ""].filter(Boolean).join(" · ");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values(), notes, items: cartPayload(cart), coupon: coupon || undefined, cartToken, locale })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (data.errors) { setErrors(data.errors); focusFirstError(data.errors); }
        setFormError(data.message ?? (es ? "Revisa los datos marcados en rojo." : "Check the fields marked in red."));
        setStatus("idle");
        topRef.current?.scrollIntoView({ behavior: "smooth" });
        return;
      }
      if (receipt) {
        const upload = new FormData();
        upload.append("file", receipt);
        await fetch(`/api/orders/${encodeURIComponent(data.id)}/proof?t=${encodeURIComponent(data.token)}`, { method: "POST", body: upload }).catch(() => undefined);
      }
      addOrder({ id: data.code, date: new Date().toISOString(), total: data.total, items: cart.map((c) => ({ name: c.name, qty: c.qty, price: c.price })), status: "pending", customer: form.name, orderType });
      track("purchase", { transaction_id: data.code, value: data.total, currency: "USD", payment_type: payment });
      window.localStorage.removeItem(COUPON_KEY);
      setResult({ code: data.code, token: data.token, guest: Boolean(data.guest) });
      clear();
      setStatus("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("idle");
      setFormError(es ? "No pudimos enviar el pedido. Revisa tu conexión e inténtalo de nuevo." : "We could not send the order. Check your connection and try again.");
    }
  }

  if (!mounted) return <p className="py-16 text-center text-sm text-muted">{tr(ui.common.loading, locale)}</p>;
  if (status === "done" && result) {
    return (
      <div className="mx-auto max-w-lg border border-line bg-paper p-8 text-center dark:border-ivory/10 dark:bg-night-raised">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-forest/25 bg-sage-soft text-forest dark:border-champagne/30 dark:bg-champagne/10 dark:text-champagne"><Check className="h-7 w-7" strokeWidth={1.5} /></span>
        <h2 className="mt-5 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.checkout.successTitle, locale)}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{es ? "Te enviamos un correo con el resumen y el enlace para seguir tu pedido. Lo confirmaremos en menos de 24 horas laborables." : "We emailed you the summary and a link to follow your order. We will confirm it within 24 business hours."}</p>
        <p className="mt-5 text-xs uppercase tracking-[0.18em] text-muted dark:text-ivory/55">{tr(ui.checkout.orderNumber, locale)}</p>
        <p className="mt-1 font-serif text-2xl text-forest dark:text-champagne">{result.code}</p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <ButtonLink href={`/pedido/${result.token}`}>{es ? "Seguir mi pedido" : "Track my order"}</ButtonLink>
          {result.guest ? (
            <button type="button" onClick={() => openAuth({ mode: "create", email: form.email, next: `/${locale}/cuenta` })} className="btn btn-outline">{es ? "Crear mi cuenta" : "Create my account"}</button>
          ) : (
            <ButtonLink href="/cuenta" variant="outline">{tr(ui.account.orders, locale)}</ButtonLink>
          )}
        </div>
      </div>
    );
  }
  if (cart.length === 0) {
    return <div className="py-16 text-center"><p className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.cart.empty, locale)}</p><ButtonLink href="/catalogo" className="mt-4">{tr(ui.cart.continueShopping, locale)}</ButtonLink></div>;
  }

  const input = "mt-1 w-full rounded-btn border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/25 dark:border-ivory/15 dark:bg-night dark:text-ivory";
  const bad = "border-error focus:border-error focus:ring-error/25";
  const label = "text-xs text-muted dark:text-ivory/60";
  const card = "rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised";
  const Err = ({ name }: { name: string }) => errors[name] ? <span id={`err-${name}`} role="alert" className="mt-1 block text-xs font-medium text-error">{errors[name]}</span> : null;
  const field = (name: string) => ({ "data-field": name, "aria-invalid": Boolean(errors[name]) || undefined, "aria-describedby": errors[name] ? `err-${name}` : undefined, onBlur: () => validateField(name) });
  const choice = (active: boolean) => cn("flex items-start gap-3 rounded-btn border px-3 py-3 text-left text-sm transition", active ? "border-mauve bg-mauve-soft/40 text-ink dark:bg-mauve/15 dark:text-ivory" : "border-line text-muted hover:border-forest/30 dark:border-ivory/10 dark:text-ivory/60");
  const selectedMethod = methods.find((method) => method.key === payment);
  const zone = delivery?.zones.find((item) => item.id === zoneId);

  return (
    <>
    <div ref={topRef} className="mb-8 border-b border-line pb-6 dark:border-ivory/10"><CheckoutSteps locale={locale} current={1} /></div>
    {!authenticated && (
      <div className="mb-6 flex flex-col gap-3 rounded-card border border-line bg-mauve-soft/30 p-4 text-sm sm:flex-row sm:items-center sm:justify-between dark:border-ivory/10 dark:bg-mauve/10">
        <p className="flex items-center gap-2 text-ink/80 dark:text-ivory/75"><UserRound className="h-4 w-4 shrink-0 text-primary" />{es ? "Estás comprando como invitado. No necesitas cuenta; tu carrito se guarda 24 horas." : "You are checking out as a guest. No account needed; your cart is kept for 24 hours."}</p>
        <button type="button" onClick={() => openAuth()} className="shrink-0 text-xs font-semibold text-primary underline-offset-4 hover:underline dark:text-champagne">{es ? "¿Tienes cuenta? Inicia sesión" : "Have an account? Sign in"}</button>
      </div>
    )}
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className={card}>
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.contact, locale)}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className={label}>{tr(ui.checkout.name, locale)} *<input autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} className={cn(input, errors.name && bad)} {...field("name")} /><Err name="name" /></label>
            <label className={label}>{tr(ui.checkout.email, locale)} *<input type="email" autoComplete="email" inputMode="email" readOnly={Boolean(account)} value={form.email} onChange={(e) => set("email", e.target.value)} className={cn(input, errors.email && bad, account && "opacity-70")} {...field("email")} /><Err name="email" /></label>
            <label className={label}>{tr(ui.checkout.phone, locale)} *<input type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={cn(input, errors.phone && bad)} {...field("phone")} /><Err name="phone" /></label>
            <label className={label}>{es ? "Carné de identidad" : "Cuban ID card number"} *<input inputMode="numeric" autoComplete="off" maxLength={11} pattern="[0-9]{11}" value={form.idCard} onChange={(e) => set("idCard", e.target.value.replace(/\D/g, "").slice(0, 11))} className={cn(input, "tabular-nums tracking-wider", errors.idCard && bad)} {...field("idCard")} /><span className="mt-1 block text-[11px] text-muted dark:text-ivory/50">{es ? "11 dígitos, sin espacios." : "11 digits, no spaces."}</span><Err name="idCard" /></label>
          </div>
          {!authenticated && (
            <label className="mt-3 flex items-start gap-2 text-xs text-muted dark:text-ivory/60"><input type="checkbox" checked={reminder} onChange={(e) => setReminder(e.target.checked)} className="mt-0.5 h-4 w-4" />{es ? "Si no termino la compra, quiero un recordatorio por correo (mi carrito se borra a las 24 horas)." : "If I don't finish, send me one reminder email (my cart is deleted after 24 hours)."}</label>
          )}
        </section>

        <section className={card}>
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.orderType, locale)}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {([["forMe", ui.checkout.forMe], ["forGift", ui.checkout.forGift], ["fromAbroad", ui.checkout.fromAbroad]] as const).map(([key, text]) => (
              <button key={key} type="button" aria-pressed={orderType === key} onClick={() => setOrderType(key)} className={cn("rounded-btn border px-3 py-2.5 text-sm", orderType === key ? "border-mauve bg-mauve-soft/40 text-ink dark:bg-mauve/15 dark:text-ivory" : "border-line text-muted hover:border-forest/30 dark:border-ivory/10 dark:text-ivory/60")}>{tr(text, locale)}</button>
            ))}
          </div>
          {orderType !== "forMe" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className={label}>{tr(ui.checkout.recipientName, locale)} *<input value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} className={cn(input, errors.recipientName && bad)} {...field("recipientName")} /><Err name="recipientName" /></label>
              <label className={label}>{tr(ui.checkout.recipientPhone, locale)}<input type="tel" value={form.recipientPhone} onChange={(e) => set("recipientPhone", e.target.value)} className={cn(input, errors.recipientPhone && bad)} {...field("recipientPhone")} /><Err name="recipientPhone" /></label>
              <label className={cn(label, "sm:col-span-2")}>{tr(ui.checkout.cardMessage, locale)}<textarea rows={2} maxLength={300} value={form.cardMessage} onChange={(e) => set("cardMessage", e.target.value)} className={cn(input, errors.cardMessage && bad)} {...field("cardMessage")} /><span className="mt-1 block text-right text-xs">{form.cardMessage.length}/300</span><Err name="cardMessage" /></label>
            </div>
          )}
          {orderType === "fromAbroad" && (
            <label className="mt-4 flex items-start gap-3 rounded-btn border border-line bg-mauve-soft/25 p-3 text-xs text-ink/80 dark:border-ivory/10 dark:bg-mauve/10 dark:text-ivory/75">
              <input type="checkbox" checked={wantsPhoto} onChange={(e) => setWantsPhoto(e.target.checked)} className="mt-0.5 h-4 w-4" />
              <span><Camera className="mr-1 inline h-4 w-4 text-primary" /><strong>{es ? "Quiero la foto de la entrega." : "Send me the delivery photo."}</strong> {es ? "Cuando entreguemos el regalo te enviaremos una foto (si quien lo recibe está de acuerdo) por correo y en el enlace de tu pedido." : "When we deliver, we'll send you a photo (if the recipient agrees) by email and on your order link."}</span>
            </label>
          )}
        </section>

        <section className={card}>
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.deliveryTitle, locale)}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={tr(ui.checkout.deliveryTitle, locale)}>
            {delivery?.pickup && (
              <button type="button" role="radio" aria-checked={fulfillment === "pickup"} onClick={() => setFulfillment("pickup")} className={choice(fulfillment === "pickup")}>
                <Store className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span><strong className="block text-ink dark:text-ivory">{es ? "Recogida en el local · gratis" : "Store pickup · free"}</strong><span className="text-xs">{delivery.pickup.address}{delivery.pickup.hours ? ` · ${delivery.pickup.hours}` : ""}</span></span>
              </button>
            )}
            {(delivery?.zones.length ?? 0) > 0 && (
              <button type="button" role="radio" aria-checked={fulfillment === "delivery"} onClick={() => setFulfillment("delivery")} className={choice(fulfillment === "delivery")}>
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                <span><strong className="block text-ink dark:text-ivory">{es ? "Envío a domicilio" : "Home delivery"}</strong><span className="text-xs">{delivery!.zones.length === 1 ? `${delivery!.zones[0].municipality} · ${formatPrice(delivery!.zones[0].fee)}` : (es ? "Elige tu zona" : "Choose your area")}</span></span>
              </button>
            )}
          </div>
          {delivery && (delivery.zones.length > 0) && (
            <p className="mt-2 text-xs text-muted dark:text-ivory/55">{es ? `Por ahora solo entregamos en ${Array.from(new Set(delivery.zones.map((z) => z.municipality))).join(", ")}.${delivery.pickup ? " Si estás en otro lugar, puedes recoger tu pedido en nuestro local." : ""}` : `For now we only deliver in ${Array.from(new Set(delivery.zones.map((z) => z.municipality))).join(", ")}.${delivery.pickup ? " Elsewhere, you can pick up at our store." : ""}`}</p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {fulfillment === "delivery" && (delivery?.zones.length ?? 0) > 1 && (
              <label className={cn(label, "sm:col-span-2")}>{es ? "Zona de entrega" : "Delivery area"} *
                <select value={zoneId} onChange={(e) => { setZoneId(e.target.value); setErrors((c) => ({ ...c, zoneId: undefined })); }} className={cn(input, errors.zoneId && bad)} {...field("zoneId")}>
                  <option value="">{es ? "Elige…" : "Choose…"}</option>
                  {delivery!.zones.map((item) => <option key={item.id} value={item.id}>{item.municipality} · {item.name} · {formatPrice(item.fee)}</option>)}
                </select><Err name="zoneId" />
              </label>
            )}
            {fulfillment === "delivery" && (
              <label className={cn(label, "sm:col-span-2")}>{tr(ui.common.address, locale)} *<input autoComplete="street-address" placeholder={es ? "Calle, número, entre calles y reparto" : "Street, number, cross streets"} value={form.address} onChange={(e) => set("address", e.target.value)} className={cn(input, errors.address && bad)} {...field("address")} /><Err name="address" /></label>
            )}
            <label className={label}>{fulfillment === "pickup" ? (es ? "Día de recogida" : "Pickup day") : tr(ui.checkout.date, locale)} *
              <input type="date" min={quote?.earliest} value={form.date} onChange={(e) => set("date", e.target.value)} className={cn(input, errors.date && bad)} {...field("date")} />
              {quote?.earliest && <span className="mt-1 block text-xs">{es ? `Primer día posible: ${quote.earliest}` : `Earliest day: ${quote.earliest}`}</span>}
              <Err name="date" />
            </label>
            {(delivery?.slots.length ?? 0) > 0 && (
              <label className={label}>{tr(ui.checkout.timeSlot, locale)} *
                <select value={form.slot} onChange={(e) => set("slot", e.target.value)} className={cn(input, errors.slot && bad)} {...field("slot")}>
                  <option value="">{es ? "Elige…" : "Choose…"}</option>
                  {delivery!.slots.map((slot) => <option key={slot.id} value={slot.id}>{slot.name} · {slot.start} – {slot.end}</option>)}
                </select><Err name="slot" />
              </label>
            )}
            <label className={cn(label, "sm:col-span-2")}>{tr(ui.checkout.notes, locale)}<textarea rows={2} maxLength={500} value={form.notes} onChange={(e) => set("notes", e.target.value)} className={cn(input, errors.notes && bad)} {...field("notes")} /><Err name="notes" /></label>
          </div>
        </section>

        <section className={card}>
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.payment, locale)}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={tr(ui.checkout.paymentMethod, locale)} data-field="payment" tabIndex={-1}>
            {visibleMethods.map((method) => (
              <button key={method.key} type="button" role="radio" aria-checked={payment === method.key} onClick={() => setPayment(method.key)} className={cn("rounded-field border px-3 py-2.5 text-left text-sm", payment === method.key ? "border-mauve bg-mauve-soft/40 text-ink dark:bg-mauve/15 dark:text-ivory" : "border-line text-muted hover:border-forest/30 dark:border-ivory/10 dark:text-ivory/60")}>{method.name}</button>
            ))}
          </div>
          <Err name="payment" />
          {selectedMethod?.instructions && <p className="mt-3 whitespace-pre-line rounded-btn bg-sand/60 px-3 py-2 text-xs text-ink/75 dark:bg-ivory/5 dark:text-ivory/65">{selectedMethod.instructions}</p>}
          {!payment.startsWith("cash") && (
            <label className="mt-4 block text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.receipt, locale)} <span className="text-xs">({es ? "opcional, puedes subirlo después desde el enlace del pedido" : "optional, you can upload it later from your order link"})</span>
              <input type="file" data-field="receipt" accept="image/jpeg,image/png,image/webp,image/avif,application/pdf" onChange={(e) => { setReceipt(e.target.files?.[0] ?? null); setErrors((c) => ({ ...c, receipt: undefined })); }} className="mt-1 block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-clay file:px-3 file:py-1.5 file:text-xs file:text-primary-dark" />
              <Err name="receipt" />
            </label>
          )}
        </section>
      </div>

      <aside className="h-fit rounded-card border border-line bg-paper p-6 shadow-card lg:sticky lg:top-24 dark:border-ivory/10 dark:bg-night-raised">
        <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.common.total, locale)}</h2>
        <ul className="mt-4 space-y-3 text-xs">
          {(quote?.lines ?? []).map((line) => {
            const item = cart.find((entry) => entry.key === line.key);
            return (
              <li key={line.key} className="flex items-center gap-3 text-ink/75 dark:text-ivory/65">
                <span className="relative">
                  <CartThumb src={item ? thumbOf(item) : null} name={line.name} className="h-12 w-12 text-base" />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-ink px-1 text-[10px] font-semibold text-ivory dark:bg-ivory dark:text-ink">{line.qty}</span>
                </span>
                <span className="min-w-0 flex-1 leading-snug">{line.name}</span>
                <span className="tabular-nums">{formatPrice(line.total)}</span>
              </li>
            );
          })}
        </ul>
        {(quote?.issues.length ?? 0) > 0 && (
          <p role="alert" className="mt-3 border border-error/30 bg-error/10 px-3 py-2 text-xs text-error">{es ? "Algunos productos ya no están disponibles o tienen menos unidades. " : "Some products are unavailable or have fewer units. "}<a href={`/${locale}/carrito`} className="font-semibold underline">{es ? "Revisar el carrito" : "Review cart"}</a></p>
        )}
        <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm dark:border-ivory/10">
          <div className="flex justify-between text-ink/70 dark:text-ivory/60"><dt>{tr(ui.common.subtotal, locale)}</dt><dd className="tabular-nums">{formatPrice(quote?.subtotal ?? 0)}</dd></div>
          {(quote?.discount ?? 0) > 0 && <div className="flex justify-between text-success dark:text-success-soft"><dt>{tr(ui.common.coupon, locale)} {quote?.coupon?.code}</dt><dd className="tabular-nums">-{formatPrice(quote!.discount)}</dd></div>}
          <div className="flex justify-between text-ink/70 dark:text-ivory/60"><dt>{fulfillment === "pickup" ? (es ? "Recogida" : "Pickup") : `${tr(ui.common.shipping, locale)}${zone ? ` · ${zone.municipality}` : ""}`}</dt><dd className="tabular-nums">{fulfillment === "pickup" ? (es ? "Gratis" : "Free") : formatPrice(quote?.shipping ?? 0)}</dd></div>
          <div className="flex justify-between font-semibold text-ink dark:text-ivory"><dt>{tr(ui.common.total, locale)}</dt><dd className="font-serif text-xl tabular-nums">{loading && !quote ? "…" : formatPrice(quote?.total ?? 0)}</dd></div>
        </dl>
        {quote?.coupon && !quote.coupon.ok && <p className="mt-2 text-xs text-error">{quote.coupon.message}</p>}
        {deposit > 0 && (quote?.total ?? 0) > 0 && (
          <label className={cn("mt-4 flex cursor-pointer items-start gap-3 rounded-btn border p-3 text-xs transition", payDeposit ? "border-primary bg-primary/5 text-ink dark:text-ivory" : "border-line text-ink/75 dark:border-ivory/10 dark:text-ivory/65")}>
            <input type="checkbox" checked={payDeposit} onChange={(e) => setPayDeposit(e.target.checked)} className="mt-0.5 h-4 w-4 accent-primary" />
            <span>
              <span className="block font-semibold">{es ? `Reservar con anticipo del ${deposit} %` : `Reserve with a ${deposit}% deposit`}</span>
              <span className="mt-0.5 block text-muted dark:text-ivory/55">
                {es
                  ? `Abonas ahora ${formatPrice(Math.round((quote?.total ?? 0) * deposit) / 100)} y el resto (${formatPrice((quote?.total ?? 0) - Math.round((quote?.total ?? 0) * deposit) / 100)}) al recibir o recoger. Te confirmamos por WhatsApp cómo abonarlo.`
                  : `Pay ${formatPrice(Math.round((quote?.total ?? 0) * deposit) / 100)} now and the rest (${formatPrice((quote?.total ?? 0) - Math.round((quote?.total ?? 0) * deposit) / 100)}) on delivery or pickup. We confirm by WhatsApp how to pay it.`}
              </span>
            </span>
          </label>
        )}
        <label className="mt-4 flex items-start gap-2 text-xs text-ink/75 dark:text-ivory/65">
          <input type="checkbox" data-field="terms" checked={terms} onChange={(e) => { setTerms(e.target.checked); setErrors((c) => ({ ...c, terms: undefined })); }} className="mt-0.5 h-4 w-4" aria-invalid={Boolean(errors.terms) || undefined} />
          <span>{es ? "Acepto las " : "I accept the "}<a href={`/${locale}/politicas`} target="_blank" className="font-semibold underline">{es ? "políticas de envío, devoluciones y privacidad" : "shipping, returns and privacy policies"}</a>.</span>
        </label>
        <Err name="terms" />
        {formError && <p role="alert" className="mt-3 border border-error/30 bg-error/10 px-3 py-2 text-xs text-error dark:text-error-soft">{formError}</p>}
        <button type="submit" disabled={status === "sending" || !quote} className="mt-4 flex w-full items-center justify-center gap-2 rounded-btn bg-forest px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-forest-deep disabled:opacity-60"><Lock className="h-4 w-4" />{status === "sending" ? tr(ui.common.sending, locale) : tr(ui.checkout.placeOrder, locale)}</button>
        <p className="mt-2 text-center text-xs text-muted dark:text-ivory/55">{payment.startsWith("cash")
          ? (fulfillment === "pickup"
            ? (es ? "No pagas nada ahora: pagas en efectivo al recoger tu pedido." : "Nothing to pay now: you pay cash when you collect your order.")
            : (es ? "No pagas nada ahora: pagas en efectivo al recibir tu pedido." : "Nothing to pay now: you pay cash when you receive your order."))
          : (es ? "No guardamos datos de tarjetas. El pago se verifica manualmente." : "We do not store card data. Payment is verified manually.")}</p>
      </aside>
    </form>
    </>
  );
}
