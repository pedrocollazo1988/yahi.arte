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
  champagne: "from-[#F6EBDD] via-[#E3C99F] to-[#C9A66B] dark:from-[#3A2E1F] dark:via-[#2C2118] dark:to-[#1F1424]",
  rose: "from-[#F6DDE8] via-[#E7A9C4] to-[#A8326D] dark:from-[#3D2032] dark:via-[#321A2A] dark:to-[#1F1424]",
  sage: "from-[#E4EFE8] via-[#BFD5C8] to-[#4F7A63] dark:from-[#22332A] dark:via-[#1B2922] dark:to-[#1F1424]",
  sand: "from-[#F6EBDD] via-[#E5CDB4] to-[#C9A66B] dark:from-[#382B20] dark:via-[#2A2019] dark:to-[#1F1424]",
  ink: "from-[#E5DEE8] via-[#B8A7BF] to-[#2B1A33] dark:from-[#35263D] dark:via-[#291B30] dark:to-[#1F1424]",
  blush: "from-[#FBEEF2] via-[#F3D6DF] to-[#C98BA5] dark:from-[#3A2530] dark:via-[#2E1C26] dark:to-[#1F1424]"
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
      <Icon aria-hidden className="absolute left-1/2 top-1/2 h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 text-ink/55 dark:text-ivory/55" strokeWidth={0.85} />
      <Icon aria-hidden className="absolute -bottom-8 -right-8 h-2/3 w-2/3 text-ivory/25 dark:text-ivory/10" strokeWidth={0.6} />
      <Orchid className="absolute -bottom-10 -left-6 h-2/3 w-auto text-ivory/35 dark:text-ivory/15" />
      <div className="absolute inset-0 ring-1 ring-inset ring-ink/5 dark:ring-white/10" />
    </div>
  );
}
