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
  champagne: "from-[#FFE7A3] via-[#FFC145] to-[#F59E0B] dark:from-[#4A3512] dark:via-[#3A290D] dark:to-[#241A08]",
  rose: "from-[#FFD1E0] via-[#FF8FB8] to-[#F43F8E] dark:from-[#4A1730] dark:via-[#3A1226] dark:to-[#240A18]",
  sage: "from-[#C8F7E4] via-[#6EE7C8] to-[#14B8A6] dark:from-[#0B3B35] dark:via-[#082E2A] dark:to-[#051F1C]",
  sand: "from-[#FFE3C2] via-[#FFB37A] to-[#FF7A59] dark:from-[#4A2612] dark:via-[#3A1D0E] dark:to-[#241208]",
  ink: "from-[#D9CCFF] via-[#A78BFA] to-[#7C3AED] dark:from-[#2A1B4A] dark:via-[#1F1438] dark:to-[#130C24]",
  blush: "from-[#FFD9F0] via-[#FF9EDB] to-[#F472B6] dark:from-[#4A1638] dark:via-[#3A112C] dark:to-[#240A1C]"
};

export function Orchid({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 160" fill="none" className={className} aria-hidden>
      <path d="M60 150c0-35-6-62 0-96" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M60 108c-10-4-18-12-22-24M60 92c9-3 16-11 20-22M60 128c-8-2-14-8-18-16" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${i === 0 ? 40 : i === 1 ? 82 : 46} ${i === 0 ? 78 : i === 1 ? 64 : 40}) scale(${i === 2 ? 0.7 : 1})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-9" rx="5" ry="9" transform={`rotate(${a})`} stroke="currentColor" strokeWidth="1" />
          ))}
          <circle r="2.2" stroke="currentColor" strokeWidth="1" />
        </g>
      ))}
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
    <div className={cn("relative isolate overflow-hidden bg-gradient-to-br", toneMap[tone], className)} role="img" aria-label={label}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,.6),transparent_58%)] dark:bg-[radial-gradient(circle_at_28%_18%,rgba(255,255,255,.10),transparent_58%)]" />
      <Icon aria-hidden className="absolute left-1/2 top-1/2 h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 text-ink/55 dark:text-white/55" strokeWidth={0.85} />
      <Icon aria-hidden className="absolute -bottom-8 -right-8 h-2/3 w-2/3 text-white/25 dark:text-white/10" strokeWidth={0.6} />
      <Orchid className="absolute -bottom-10 -left-6 h-2/3 w-auto text-white/35 dark:text-white/15" />
      <div className="absolute inset-0 ring-1 ring-inset ring-black/5 dark:ring-white/10" />
    </div>
  );
}
