"use client";

import { Check, Lock } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { LocalLink } from "@/components/locale";
import { ButtonLink } from "@/components/ui";
import { CheckoutSteps } from "@/components/checkout-steps";
import { provinces } from "@/data/zones";
import { daysLabel, ui, tr, type Locale } from "@/lib/i18n";
import { cn, formatPrice } from "@/lib/utils";
import { track } from "@/lib/analytics";

export function CheckoutForm({ locale }: { locale: Locale }) {
  const { cart, subtotal, clear, addOrder, mounted } = useStore();
  const [orderType, setOrderType] = useState<"forMe" | "forGift" | "fromAbroad">("forMe");
  const [province, setProvince] = useState(0);
  const [municipality, setMunicipality] = useState(0);
  const [payment, setPayment] = useState("tropipay");
  const [receipt, setReceipt] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done">("idle");
  const [orderId, setOrderId] = useState("");
  const [error, setError] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", date: "", timeSlot: "09-12", notes: "", cardMessage: "", recipientName: "", recipientPhone: "" });

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const zone = provinces[province];
  const shipping = zone.fee;
  const total = subtotal + shipping;
  const input = "mt-1 w-full rounded-btn border border-line bg-paper px-4 py-2.5 text-sm text-ink outline-none transition focus:border-mauve focus:ring-1 focus:ring-mauve/25 dark:border-ivory/15 dark:bg-night dark:text-ivory";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setError(false);
    track("begin_checkout", { value: total, currency: "USD", items: cart.length });
    const id = `YA-${Date.now().toString().slice(-6)}`;
    const payload = {
      id, orderType, customer: form.name, email: form.email, phone: form.phone, address: form.address,
      province: zone.name.es, municipality: zone.municipalities[municipality]?.es ?? "",
      date: form.date, timeSlot: form.timeSlot, payment, receipt, notes: form.notes,
      cardMessage: form.cardMessage, recipientName: form.recipientName, recipientPhone: form.recipientPhone,
      items: cart.map((c) => ({ name: c.name, qty: c.qty, price: c.price })), subtotal, shipping, total, status: "pending", locale
    };
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (response.status === 401) {
        window.location.assign(`/${locale}/entrar?next=${encodeURIComponent(`/${locale}/checkout`)}`);
        return;
      }
      if (!response.ok) throw new Error("order_failed");
      addOrder({ id, date: new Date().toISOString(), total, items: cart.map((c) => ({ name: c.name, qty: c.qty, price: c.price })), status: "pending", customer: form.name, orderType });
      track("purchase", { transaction_id: id, value: total, currency: "USD", payment_type: payment });
      setOrderId(id);
      clear();
      setStatus("done");
    } catch { setStatus("idle"); setError(true); }
  }

  if (!mounted) return <p className="py-16 text-center text-sm text-muted">{tr(ui.common.loading, locale)}</p>;
  if (status === "done") {
    return (
      <div className="mx-auto max-w-lg border border-line bg-paper p-8 text-center dark:border-ivory/10 dark:bg-night-raised">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-forest/25 bg-sage-soft text-forest dark:border-champagne/30 dark:bg-champagne/10 dark:text-champagne"><Check className="h-7 w-7" strokeWidth={1.5} /></span>
        <h2 className="mt-5 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.checkout.successTitle, locale)}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted dark:text-ivory/60">{tr(ui.checkout.successText, locale)}</p>
        <p className="mt-5 text-[10px] uppercase tracking-[0.18em] text-muted dark:text-ivory/55">{tr(ui.checkout.orderNumber, locale)}</p>
        <p className="mt-1 font-serif text-2xl text-forest dark:text-champagne">{orderId}</p>
        <ButtonLink href="/cuenta" className="mt-6">{tr(ui.account.orders, locale)}</ButtonLink>
      </div>
    );
  }
  if (cart.length === 0) {
    return <div className="py-16 text-center"><p className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.cart.empty, locale)}</p><ButtonLink href="/catalogo" className="mt-4">{tr(ui.cart.continueShopping, locale)}</ButtonLink></div>;
  }

  return (
    <>
    <div className="mb-8 border-b border-line pb-6 dark:border-ivory/10"><CheckoutSteps locale={locale} current={1} /></div>
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised">
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.contact, locale)}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.name, locale)}<input required minLength={2} value={form.name} onChange={(e) => set("name", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.email, locale)}<input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.phone, locale)}<input required type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.date, locale)}<input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={input} /></label>
          </div>
        </section>

        <section className="rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised">
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.orderType, locale)}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {([["forMe", ui.checkout.forMe], ["forGift", ui.checkout.forGift], ["fromAbroad", ui.checkout.fromAbroad]] as const).map(([key, label]) => (
              <button key={key} type="button" onClick={() => setOrderType(key)} className={cn("rounded-btn border px-3 py-2.5 text-sm", orderType === key ? "border-mauve bg-mauve-soft/40 text-ink dark:bg-mauve/15 dark:text-ivory" : "border-line text-muted hover:border-forest/30 dark:border-ivory/10 dark:text-ivory/60")}>{tr(label, locale)}</button>
            ))}
          </div>
          {orderType !== "forMe" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.recipientName, locale)}<input required value={form.recipientName} onChange={(e) => set("recipientName", e.target.value)} className={input} /></label>
              <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.recipientPhone, locale)}<input value={form.recipientPhone} onChange={(e) => set("recipientPhone", e.target.value)} className={input} /></label>
              <label className="sm:col-span-2 text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.cardMessage, locale)}<textarea rows={2} value={form.cardMessage} onChange={(e) => set("cardMessage", e.target.value)} className={input} /></label>
            </div>
          )}
        </section>

        <section className="rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised">
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.deliveryTitle, locale)}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.province, locale)}
              <select value={province} onChange={(e) => { setProvince(Number(e.target.value)); setMunicipality(0); }} className={input}>
                {provinces.map((p, i) => <option key={p.name.es} value={i}>{p.name[locale]}</option>)}
              </select>
            </label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.municipality, locale)}
              <select value={municipality} onChange={(e) => setMunicipality(Number(e.target.value))} className={input}>
                {zone.municipalities.map((m, i) => <option key={m.es} value={i}>{m[locale]}</option>)}
              </select>
            </label>
            <label className="sm:col-span-2 text-xs text-muted dark:text-ivory/60">{tr(ui.common.address, locale)}<input required minLength={5} value={form.address} onChange={(e) => set("address", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.timeSlot, locale)}
              <select value={form.timeSlot} onChange={(e) => set("timeSlot", e.target.value)} className={input}>
                <option value="09-12">09:00 – 12:00</option><option value="12-15">12:00 – 15:00</option><option value="15-18">15:00 – 18:00</option>
              </select>
            </label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.notes, locale)}<input value={form.notes} onChange={(e) => set("notes", e.target.value)} className={input} /></label>
          </div>
          <p className="mt-2 text-[11px] text-primary dark:text-champagne">{zone.name[locale]} · ${zone.fee} · {daysLabel(zone.days, locale)}</p>
        </section>

        <section className="rounded-card border border-line bg-paper p-5 shadow-card dark:border-ivory/10 dark:bg-night-raised">
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.payment, locale)}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {([["tropipay", ui.checkout.tropipay], ["transfermovil", ui.checkout.transfermovil], ["enzona", ui.checkout.enzona], ["zelle", ui.checkout.zelle], ["cash", ui.checkout.cash]] as const).map(([key, label]) => (
              <button key={key} type="button" onClick={() => setPayment(key)} className={cn("rounded-field border px-3 py-2.5 text-left text-sm", payment === key ? "border-mauve bg-mauve-soft/40 text-ink dark:bg-mauve/15 dark:text-ivory" : "border-line text-muted hover:border-forest/30 dark:border-ivory/10 dark:text-ivory/60")}>{tr(label, locale)}</button>
            ))}
          </div>
          {payment !== "cash" && (
            <label className="mt-4 block text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.receipt, locale)}
              <input type="file" accept="image/*,.pdf" onChange={(e) => setReceipt(e.target.files?.[0]?.name ?? "")} className="mt-1 block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-clay file:px-3 file:py-1.5 file:text-xs file:text-primary-dark" />
            </label>
          )}
        </section>
      </div>

      <aside className="h-fit rounded-card border border-line bg-paper p-6 shadow-card lg:sticky lg:top-24 dark:border-ivory/10 dark:bg-night-raised">
        <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.common.total, locale)}</h2>
        <ul className="mt-3 space-y-1.5 text-xs">
          {cart.map((c) => <li key={c.key} className="flex justify-between gap-2 text-ink/70 dark:text-ivory/60"><span>{c.qty}× {c.name}</span><span>{formatPrice(c.price * c.qty)}</span></li>)}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm dark:border-ivory/10">
          <div className="flex justify-between text-ink/70 dark:text-ivory/60"><dt>{tr(ui.common.subtotal, locale)}</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between text-ink/70 dark:text-ivory/60"><dt>{tr(ui.common.shipping, locale)}</dt><dd>{formatPrice(shipping)}</dd></div>
          <div className="flex justify-between font-semibold text-ink dark:text-ivory"><dt>{tr(ui.common.total, locale)}</dt><dd className="font-serif text-xl">{formatPrice(total)}</dd></div>
        </dl>
        {error && <p role="alert" className="mt-3 border border-error/30 bg-error/10 px-3 py-2 text-xs text-error dark:text-error-soft">{tr(ui.common.error, locale)}</p>}
        <button type="submit" disabled={status === "sending"} className="mt-4 flex w-full items-center justify-center gap-2 rounded-btn bg-forest px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-forest-deep disabled:opacity-60"><Lock className="h-4 w-4" />{status === "sending" ? tr(ui.common.sending, locale) : tr(ui.checkout.placeOrder, locale)}</button>
        <p className="mt-2 text-center text-[10px] text-muted dark:text-ivory/55">{locale === "es" ? "No guardamos datos de tarjetas. El pago se verifica manualmente." : "We do not store card data. Payment is verified manually."}</p>
      </aside>
    </form>
    </>
  );
}
