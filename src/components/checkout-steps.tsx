import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";

export function CheckoutSteps({ locale, current }: { locale: Locale; current: 0 | 1 | 2 }) {
  const steps = locale === "es" ? ["Carrito", "Datos", "Confirmar"] : ["Cart", "Details", "Confirm"];
  return (
    <ol className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.16em] sm:gap-4">
      {steps.map((step, index) => {
        const done = index < current;
        const active = index === current;
        return (
          <li key={step} className="flex flex-1 items-center gap-2">
            <span className={cn("grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px]", done && "border-forest bg-forest text-ivory", active && "border-mauve-deep bg-mauve-deep text-ivory", !done && !active && "border-line text-muted dark:border-ivory/20 dark:text-ivory/45")}>
              {done ? <Check className="h-3 w-3" strokeWidth={2} /> : index + 1}
            </span>
            <span className={cn("hidden sm:inline", active ? "text-ink dark:text-ivory" : "text-muted dark:text-ivory/45")}>{step}</span>
            {index < steps.length - 1 && <span className={cn("ml-1 h-px flex-1", done ? "bg-forest/40" : "bg-line dark:bg-ivory/15")} aria-hidden />}
          </li>
        );
      })}
    </ol>
  );
}
