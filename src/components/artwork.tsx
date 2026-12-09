import {
  Baby, Briefcase, CakeSlice, CircleDot, Coffee, Crown, Flame, Flower2, Frame, Gem,
  Gift, Heart, Mail, PartyPopper, ShoppingBasket, Smile, Sparkles, Wine
} from "lucide-react";
import type { IconName, Tone } from "@/data";
import { cn } from "@/lib/utils";

const iconMap = {
  flower: Flower2, gift: Gift, cake: CakeSlice, heart: Heart, sparkles: Sparkles,
  wine: Wine, coffee: Coffee, balloon: PartyPopper, frame: Frame, gem: Gem,
  baby: Baby, briefcase: Briefcase, candle: Flame, teddy: Smile, basket: ShoppingBasket,
  card: Mail, crown: Crown, ring: CircleDot
} as const;

const toneMap: Record<Tone, string> = {
  champagne: "bg-paper text-forest dark:bg-night-raised dark:text-champagne",
  rose: "bg-paper text-forest dark:bg-night-raised dark:text-champagne",
  sage: "bg-sand/60 text-forest dark:bg-night-raised dark:text-champagne",
  sand: "bg-paper text-forest dark:bg-night-raised dark:text-champagne",
  ink: "bg-plum text-ivory",
  blush: "bg-sand/60 text-forest dark:bg-night-raised dark:text-champagne"
};

/** Single-line orchid taken from the brand emblem: used as divider, watermark and empty state. */
// Decoración de orquídea retirada a petición de Pedro: el logo solo va en la cabecera.
export function Orchid(_: { className?: string; strokeWidth?: number }) {
  return null;
}

// Orquídea de línea. Con `filled`, los pétalos llevan un velo del mismo color (se usa en la cabecera).
export function OrchidLegacy({ className, strokeWidth = 1.2, filled = false }: { className?: string; strokeWidth?: number; filled?: boolean }) {
  return (
    <svg viewBox="0 0 120 160" fill="none" className={className} aria-hidden>
      <g stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" fill={filled ? "currentColor" : "none"} fillOpacity={filled ? 0.35 : undefined}>
        <path d="M60 156c-2-24 2-42 0-64" />
        <path d="M59 126c-16-3-28-13-33-28 14 2 27 12 33 28Z" />
        <path d="M61 120c14-5 25-15 30-29-14 3-25 13-30 29Z" />
        <path d="M60 92c-1-8 0-17 0-28" />
        <path d="M60 64c-7-8-8-20 0-30 8 10 7 22 0 30Z" />
        <path d="M60 64c-12-4-24 0-30 10 12 4 24 0 30-10Z" />
        <path d="M60 64c12-4 24 0 30 10-12 4-24 0-30-10Z" />
        <path d="M60 64c-8 8-14 18-12 28 10-6 14-16 12-28Z" />
        <path d="M60 64c8 8 14 18 12 28-10-6-14-16-12-28Z" />
        <path d="M60 64c-3 5-3 10 0 14 3-4 3-9 0-14Z" />
        <path d="M52 46c-3-4-2-8 2-10M68 46c3-4 2-8-2-10" opacity=".55" />
        <path d="M46 78c-4 2-6 6-6 10M74 78c4 2 6 6 6 10" opacity=".55" />
        <path d="M90 40c4-4 9-4 12 0 2 4-1 8-6 8-4 0-6-4-6-8Z" />
        <path d="M90 40c-3-2-4-6-3-9" />
      </g>
    </svg>
  );
}

export function Artwork({
  icon,
  tone,
  className,
  label
}: {
  icon: IconName;
  tone: Tone;
  className?: string;
  label?: string;
}) {
  const Icon = iconMap[icon] ?? Sparkles;
  return (
    <div className={cn("relative isolate overflow-hidden", toneMap[tone], className)} role="img" aria-label={label}>
      <Orchid className="absolute -bottom-8 -right-6 h-2/3 w-auto opacity-[0.16]" strokeWidth={1} />
      <Icon aria-hidden className="absolute left-1/2 top-1/2 h-[36%] w-[36%] -translate-x-1/2 -translate-y-1/2 opacity-70" strokeWidth={1.1} />
      <span aria-hidden className="absolute inset-0 ring-1 ring-inset ring-ink/5 dark:ring-white/10" />
    </div>
  );
}
