"use client";

import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { ui, tr, type Locale } from "@/lib/i18n";
import { cn, formatPrice } from "@/lib/utils";
import { PersonalizeChoices } from "@/components/personalize-choices";
import { emptyChoice, personalizationNote, type PersonalizationOptions } from "@/lib/personalization";

type Base = { id: string; name: string; price: number };
type Extra = { id: string; name: string; price: number };

export function ComboBuilder({ bases, extras, locale, options }: { bases: Base[]; extras: Extra[]; locale: Locale; options: PersonalizationOptions }) {
  const { add, notify } = useStore();
  const [base, setBase] = useState<Base>(bases[0]);
  const [chosen, setChosen] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [choice, setChoice] = useState(emptyChoice);
  const total = base.price + extras.filter((e) => chosen.includes(e.id)).reduce((n, e) => n + e.price, 0);
  const chosenExtras = extras.filter((e) => chosen.includes(e.id));

  function toggle(id: string) {
    setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));
  }

  async function handleAdd() {
    if (adding) return;
    setAdding(true);
    const note = `${tr(ui.combos.base, locale)}: ${base.name} · ${tr(ui.combos.extras, locale)}: ${chosenExtras.map((e) => e.name).join(", ") || "—"}${personalizationNote(choice) ? ` · ${personalizationNote(choice)}` : ""}`;
    const added = await add({
      key: `combo-build-${Date.now()}`,
      id: `build-${base.id}`,
      kind: "combo",
      slug: "arma-tu-regalo",
      name: `${tr(ui.combos.buildTitle, locale)} · ${base.name}`,
      price: total,
      note,
      baseId: base.id,
      extras: chosenExtras.map((e) => e.id),
      image: "/hero/caja-regalo-hd.webp"
    });
    setAdding(false);
    if (added) notify(tr(ui.common.added, locale));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <section>
          <h2 className="mb-3 font-serif text-xl text-ink dark:text-ivory">{tr(ui.combos.base, locale)}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {bases.map((b) => (
              <button key={b.id} type="button" onClick={() => setBase(b)} className={cn("rounded-card border p-4 text-left transition", base.id === b.id ? "border-forest bg-sage-soft/60" : "border-line hover:border-forest/35 dark:border-ivory/10")}>
                <p className="text-sm font-semibold text-ink dark:text-ivory">{b.name}</p>
                <p className="mt-1 font-serif text-lg text-mauve-deep dark:text-champagne">{formatPrice(b.price)}</p>
              </button>
            ))}
          </div>
        </section>
        <section>
          <h2 className="mb-3 font-serif text-xl text-ink dark:text-ivory">{tr(ui.combos.extras, locale)}</h2>
          <div className="grid gap-2 sm:grid-cols-2">
            {extras.map((e) => {
              const active = chosen.includes(e.id);
              return (
                <button key={e.id} type="button" onClick={() => toggle(e.id)} className={cn("flex items-center justify-between gap-2 rounded-btn border px-3 py-2.5 text-left transition", active ? "border-forest bg-sage-soft/60" : "border-line hover:border-forest/35 dark:border-ivory/10")}>
                  <span className="flex items-center gap-2 text-sm text-ink dark:text-ivory">{active ? <Check className="h-4 w-4 text-mauve-deep dark:text-champagne" /> : <Plus className="h-4 w-4 text-muted" />}{e.name}</span>
                  <span className="text-xs font-semibold text-mauve-deep dark:text-champagne">{formatPrice(e.price)}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-card border border-line bg-paper p-6 lg:sticky lg:top-24 dark:bg-paper/5">
        <h2 className="font-serif text-xl text-ink dark:text-ivory">{tr(ui.combos.summary, locale)}</h2>
        <ul className="mt-3 space-y-1.5 text-sm">
          <li className="flex justify-between text-ink dark:text-ivory"><span>{base.name}</span><span>{formatPrice(base.price)}</span></li>
          {chosenExtras.map((e) => <li key={e.id} className="flex justify-between text-muted dark:text-ivory/60"><span>+ {e.name}</span><span>{formatPrice(e.price)}</span></li>)}
          {chosenExtras.length === 0 && <li className="text-xs text-muted dark:text-ivory/55">{tr(ui.combos.empty, locale)}</li>}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4 dark:border-ivory/10">
          <span className="text-sm font-medium text-ink dark:text-ivory">{tr(ui.common.total, locale)}</span>
          <span className="font-serif text-2xl text-ink dark:text-ivory">{formatPrice(total)}</span>
        </div>
        <PersonalizeChoices locale={locale} options={options} value={choice} onChange={setChoice} compact className="mt-4" />
        <button type="button" onClick={handleAdd} disabled={adding} className="mt-4 w-full rounded-btn bg-forest px-5 py-3 text-sm font-semibold text-ivory disabled:opacity-60">{tr(ui.combos.addCombo, locale)}</button>
      </aside>
    </div>
  );
}
