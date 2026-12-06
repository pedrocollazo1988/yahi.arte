"use client";

import { Check, Lock } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { LocalLink } from "@/components/locale";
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
  const input = "mt-1 w-full rounded-xl border border-ink/15 bg-paper px-4 py-2.5 text-sm text-ink transition focus:border-copper focus:outline-none focus:ring-2 focus:ring-copper/15 dark:border-ivory/15 dark:bg-night-raised dark:text-ivory";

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
      <div className="mx-auto max-w-lg rounded-3xl border border-copper/30 bg-paper p-8 text-center dark:bg-night-raised">
        <span className="success-pop mx-auto grid h-14 w-14 place-items-center rounded-full bg-copper/10 text-copper"><Check className="h-7 w-7" /></span>
        <h2 className="mt-4 font-serif text-2xl text-ink dark:text-ivory">{tr(ui.checkout.successTitle, locale)}</h2>
        <p className="mt-2 text-sm text-muted dark:text-ivory/60">{tr(ui.checkout.successText, locale)}</p>
        <p className="mt-4 text-xs uppercase tracking-wide text-muted dark:text-ivory/55">{tr(ui.checkout.orderNumber, locale)}</p>
        <p className="font-serif text-2xl text-copper">{orderId}</p>
        <LocalLink href="/cuenta" className="mt-6 inline-flex rounded-full bg-copper-solid px-6 py-3 text-sm font-semibold text-ivory">{tr(ui.account.orders, locale)}</LocalLink>
      </div>
    );
  }
  if (cart.length === 0) {
    return <div className="py-16 text-center"><p className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.cart.empty, locale)}</p><LocalLink href="/catalogo" className="mt-4 inline-flex rounded-full bg-copper-solid px-6 py-3 text-sm font-semibold text-ivory">{tr(ui.cart.continueShopping, locale)}</LocalLink></div>;
  }

  return (
    <>
    <ol aria-label={locale === "es" ? "Progreso del checkout" : "Checkout progress"} className="mb-7 grid grid-cols-3 gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted dark:text-ivory/50">
      {[
        locale === "es" ? "Datos" : "Details",
        locale === "es" ? "Entrega" : "Delivery",
        locale === "es" ? "Pago" : "Payment"
      ].map((step, index) => (
        <li key={step} className={cn("flex items-center gap-2 rounded-full border px-3 py-2", index === 0 ? "border-orchid/40 bg-orchid/10 text-orchid dark:border-champagne/30 dark:bg-champagne/10 dark:text-champagne" : "border-line/80 bg-paper dark:border-ivory/10 dark:bg-night-raised")}>
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/25 text-[9px]">{index + 1}</span>
          {step}
        </li>
      ))}
    </ol>
    <form onSubmit={submit} className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="space-y-6">
        <section className="rounded-2xl border border-ink/8 bg-paper p-5 dark:border-ivory/10 dark:bg-night-raised">
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.contact, locale)}</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.name, locale)}<input required minLength={2} value={form.name} onChange={(e) => set("name", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.email, locale)}<input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.phone, locale)}<input required type="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} className={input} /></label>
            <label className="text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.date, locale)}<input type="date" value={form.date} onChange={(e) => set("date", e.target.value)} className={input} /></label>
          </div>
        </section>

        <section className="rounded-2xl border border-ink/8 bg-paper p-5 dark:border-ivory/10 dark:bg-night-raised">
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.orderType, locale)}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {([["forMe", ui.checkout.forMe], ["forGift", ui.checkout.forGift], ["fromAbroad", ui.checkout.fromAbroad]] as const).map(([key, label]) => (
              <button key={key} type="button" onClick={() => setOrderType(key)} className={cn("rounded-xl border px-3 py-2.5 text-sm", orderType === key ? "border-copper bg-copper/10 text-ink dark:text-ivory" : "border-ink/10 text-ink/70 dark:border-ivory/10 dark:text-ivory/60")}>{tr(label, locale)}</button>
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

        <section className="rounded-2xl border border-ink/8 bg-paper p-5 dark:border-ivory/10 dark:bg-night-raised">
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
          <p className="mt-2 text-[11px] text-copper">{zone.name[locale]} · ${zone.fee} · {daysLabel(zone.days, locale)}</p>
        </section>

        <section className="rounded-2xl border border-ink/8 bg-paper p-5 dark:border-ivory/10 dark:bg-night-raised">
          <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.checkout.payment, locale)}</h2>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {([["tropipay", ui.checkout.tropipay], ["transfermovil", ui.checkout.transfermovil], ["enzona", ui.checkout.enzona], ["zelle", ui.checkout.zelle], ["cash", ui.checkout.cash]] as const).map(([key, label]) => (
              <button key={key} type="button" onClick={() => setPayment(key)} className={cn("rounded-xl border px-3 py-2.5 text-left text-sm", payment === key ? "border-copper bg-copper/10 text-ink dark:text-ivory" : "border-ink/10 text-ink/70 dark:border-ivory/10 dark:text-ivory/60")}>{tr(label, locale)}</button>
            ))}
          </div>
          {payment !== "cash" && (
            <label className="mt-4 block text-xs text-muted dark:text-ivory/60">{tr(ui.checkout.receipt, locale)}
              <input type="file" accept="image/*,.pdf" onChange={(e) => setReceipt(e.target.files?.[0]?.name ?? "")} className="mt-1 block w-full text-xs text-muted file:mr-3 file:rounded-full file:border-0 file:bg-copper/10 file:px-3 file:py-1.5 file:text-xs file:text-copper" />
            </label>
          )}
        </section>
      </div>

      <aside className="h-fit rounded-3xl border border-ink/8 bg-paper p-6 lg:sticky lg:top-24 dark:border-ivory/10 dark:bg-night-raised">
        <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.common.total, locale)}</h2>
        <ul className="mt-3 space-y-1.5 text-xs">
          {cart.map((c) => <li key={c.key} className="flex justify-between gap-2 text-ink/70 dark:text-ivory/60"><span>{c.qty}× {c.name}</span><span>{formatPrice(c.price * c.qty)}</span></li>)}
        </ul>
        <dl className="mt-3 space-y-1.5 border-t border-ink/10 pt-3 text-sm dark:border-ivory/10">
          <div className="flex justify-between text-ink/70 dark:text-ivory/60"><dt>{tr(ui.common.subtotal, locale)}</dt><dd>{formatPrice(subtotal)}</dd></div>
          <div className="flex justify-between text-ink/70 dark:text-ivory/60"><dt>{tr(ui.common.shipping, locale)}</dt><dd>{formatPrice(shipping)}</dd></div>
          <div className="flex justify-between font-semibold text-ink dark:text-ivory"><dt>{tr(ui.common.total, locale)}</dt><dd className="font-serif text-xl">{formatPrice(total)}</dd></div>
        </dl>
        {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700 dark:bg-red-500/10 dark:text-red-300">{tr(ui.common.error, locale)}</p>}
        <button type="submit" disabled={status === "sending"} className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-copper-solid px-6 py-3 text-sm font-semibold text-ivory disabled:opacity-60"><Lock className="h-4 w-4" />{status === "sending" ? tr(ui.common.sending, locale) : tr(ui.checkout.placeOrder, locale)}</button>
        <p className="mt-2 text-center text-[10px] text-muted dark:text-ivory/55">{locale === "es" ? "No guardamos datos de tarjetas. El pago se verifica manualmente." : "We do not store card data. Payment is verified manually."}</p>
      </aside>
    </form>
    </>
  );
}
