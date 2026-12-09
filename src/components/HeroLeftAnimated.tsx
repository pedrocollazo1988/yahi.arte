import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui";

type HeroStat = { value: string; label: string };

type Props = {
  locale: "es" | "en";
  eyebrow: string;
  title: string;
  text: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
  stats: HeroStat[];
};

// Texto de la portada. Se pinta tal cual, sin animación de entrada: es el
// contenido principal (LCP) y tiene que verse y leerse desde el primer momento.
export function HeroLeftAnimated({
  eyebrow,
  title,
  text,
  primaryLabel,
  primaryHref,
  secondaryLabel,
  secondaryHref,
  stats
}: Props) {
  const words = title.trim().split(/\s+/);
  const accent = words.length > 1 ? words.pop() ?? "" : "";
  const lead = words.join(" ");

  return (
    <div className="relative z-10 lg:col-span-5">
      <span className="eyebrow text-gold dark:text-champagne">{eyebrow}</span>
      <h1 className="mt-5 text-pretty font-serif text-[clamp(2.6rem,7.4vw,4.9rem)] font-medium leading-[1] tracking-[-0.02em] text-ink dark:text-ivory">
        {lead}
        {accent ? (
          <>
            {" "}
            <span className="block font-script text-[1.25em] font-normal leading-[1.05] text-gold dark:text-champagne">{accent}</span>
          </>
        ) : null}
      </h1>
      <p className="mt-5 max-w-md text-base leading-relaxed text-muted sm:text-[17px] dark:text-ivory/70">{text}</p>
      <div className="mt-7 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href={primaryHref} className="w-full px-6 sm:w-auto">
          {primaryLabel} <ArrowRight className="h-4 w-4" aria-hidden />
        </ButtonLink>
        <ButtonLink href={secondaryHref} variant="outline" className="w-full px-6 sm:w-auto">
          {secondaryLabel}
        </ButtonLink>
      </div>
      {stats.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-5 dark:border-ivory/10">
          {stats.map((stat) => (
            <span key={`${stat.value}-${stat.label}`} className="inline-flex items-baseline gap-1.5">
              <span className="font-serif text-xl leading-none text-ink dark:text-ivory">{stat.value}</span>
              <span className="max-w-[7rem] text-[10px] uppercase leading-tight tracking-[0.12em] text-muted dark:text-ivory/60">{stat.label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
