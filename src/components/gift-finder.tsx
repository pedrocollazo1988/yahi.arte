"use client";

import { ArrowRight, Check, RotateCcw } from "lucide-react";
import { useState } from "react";
import { Artwork } from "@/components/artwork";
import { LocalLink } from "@/components/locale";
import { AddToCart } from "@/components/add-to-cart";
import type { IconName, Tone } from "@/data";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn, formatPrice } from "@/lib/utils";

type Item = { id: string; slug: string; name: string; price: number; occasions: string[]; recipients: string[]; tags: string[]; icon: IconName; tone: Tone };

export function GiftFinder({
  items, recipients, occasions, locale
}: {
  items: Item[];
  recipients: { slug: string; label: string }[];
  occasions: { slug: string; label: string }[];
  locale: Locale;
}) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ recipient: "", occasion: "", budget: "", style: "" });
  const [done, setDone] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  const steps = [
    { key: "recipient" as const, q: tr(ui.giftFinder.q1, locale), options: recipients.map((r) => ({ value: r.slug, label: r.label })) },
    { key: "occasion" as const, q: tr(ui.giftFinder.q2, locale), options: occasions.map((o) => ({ value: o.slug, label: o.label })) },
    { key: "budget" as const, q: tr(ui.giftFinder.q3, locale), options: [15, 30, 60].map((b) => ({ value: String(b), label: `${tr(ui.common.upTo, locale)} ${formatPrice(b)}` })) },
    { key: "style" as const, q: tr(ui.giftFinder.q4, locale), options: Object.entries(ui.giftFinder.q4Options).map(([value, label]) => ({ value, label: pickLabel(label, locale) })) }
  ];

  function pickLabel(value: { es: string; en: string }, loc: Locale) { return value[loc]; }

  function choose(key: keyof typeof answers, value: string) {
    setAnswers((a) => ({ ...a, [key]: value }));
    if (step < steps.length - 1) setStep(step + 1);
    else setDone(true);
  }

  const budget = Number(answers.budget || 999);
  const styleTags: Record<string, string[]> = {
    clasico: ["elegante", "premium", "flores"],
    romantico: ["rosas", "flores", "vela", "chocolate"],
    divertido: ["globos", "fiesta", "peluche", "ninos"],
    minimal: ["aroma", "tarjeta", "cafe", "gourmet"]
  };
  const scored = items
    .filter((i) => (!answers.recipient || i.recipients.includes(answers.recipient)) && (!answers.occasion || i.occasions.includes(answers.occasion)))
    .map((i) => ({ ...i, score: (styleTags[answers.style] ?? []).filter((t) => i.tags.includes(t)).length }))
    .sort((a, b) => b.score - a.score || a.price - b.price);
  const results = (scored.length ? scored : items).slice(0, 3);

  function restart() {
    setAnswers({ recipient: "", occasion: "", budget: "", style: "" });
    setStep(0); setDone(false); setSent(false);
  }

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    try {
      await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, locale, source: "gift-finder" }) });
      setSent(true);
    } catch { setSent(false); }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-center justify-center gap-2">
        {steps.map((s, i) => (
          <span key={s.key} className={cn("h-1.5 flex-1 rounded-full transition", i <= step ? "bg-champagne" : "bg-ink/10 dark:bg-white/10")} />
        ))}
      </div>

      {!done ? (
        <div className="rounded-3xl border border-ink/8 bg-white p-6 sm:p-10 dark:border-white/10 dark:bg-[#171717]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-champagne">{tr(ui.common.step, locale)} {step + 1} {tr(ui.common.of, locale)} {steps.length}</p>
          <h2 className="mt-2 font-serif text-2xl text-ink dark:text-white">{steps[step].q}</h2>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            {steps[step].options.map((opt) => (
              <button key={opt.value} type="button" onClick={() => choose(steps[step].key, opt.value)}
                className={cn("flex items-center justify-between rounded-2xl border px-4 py-3 text-left text-sm transition hover:border-champagne", answers[steps[step].key] === opt.value ? "border-champagne bg-champagne/10 text-ink dark:text-white" : "border-ink/10 text-ink/80 dark:border-white/10 dark:text-white/70")}>
                {opt.label}<ArrowRight className="h-4 w-4 text-champagne" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <div className="rounded-3xl border border-ink/8 bg-white p-6 sm:p-8 dark:border-white/10 dark:bg-[#171717]">
            <h2 className="font-serif text-2xl text-ink dark:text-white">{tr(ui.giftFinder.resultTitle, locale)}</h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {results.map((item) => (
                <div key={item.id} className="overflow-hidden rounded-2xl border border-ink/8 dark:border-white/10">
                  <Artwork icon={item.icon} tone={item.tone} label={item.name} className="aspect-square w-full" />
                  <div className="p-3">
                    <p className="font-serif text-base text-ink dark:text-white">{item.name}</p>
                    <p className="text-sm font-semibold text-champagne">{formatPrice(item.price)}</p>
                    <LocalLink href={`/producto/${item.slug}`} className="mt-1 inline-block text-[11px] text-muted underline dark:text-white/50">{tr(ui.common.view, locale)}</LocalLink>
                    <AddToCart locale={locale} className="mt-2 w-full px-3 py-2 text-xs" item={{ key: `product-${item.id}`, id: item.id, kind: "product", slug: item.slug, name: item.name, price: item.price }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-4 py-2 text-xs font-medium text-ink dark:border-white/15 dark:text-white"><RotateCcw className="h-3.5 w-3.5" /> {tr(ui.giftFinder.restart, locale)}</button>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-champagne/25 bg-white/60 p-6 dark:bg-white/5">
            <p className="text-sm text-ink dark:text-white">{tr(ui.giftFinder.emailCapture, locale)}</p>
            {sent ? (
              <p className="mt-3 inline-flex items-center gap-2 text-sm text-champagne"><Check className="h-4 w-4" />{tr(ui.common.subscribed, locale)}</p>
            ) : (
              <form onSubmit={subscribe} className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={tr(ui.common.emailPlaceholder, locale)} className="w-full rounded-full border border-ink/15 bg-white px-4 py-2.5 text-sm dark:border-white/15 dark:bg-[#1a1a1a] dark:text-white" />
                <button type="submit" className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white dark:bg-champagne dark:text-ink">{tr(ui.common.subscribe, locale)}</button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
