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
  champagne: "from-[#F0E0C8] via-[#D9BE97] to-[#B08D57] dark:from-[#3A2C1E] dark:via-[#2B2016] dark:to-[#1B130D]",
  rose: "from-[#F3D3E1] via-[#D98BAF] to-[#C2185B] dark:from-[#3A1E2A] dark:via-[#2B1620] dark:to-[#1B0D14]",
  sage: "from-[#E4E2D8] via-[#C4C1AE] to-[#96917B] dark:from-[#2E2D26] dark:via-[#22211B] dark:to-[#161510]",
  sand: "from-[#F0E3D4] via-[#D9BFA8] to-[#BC8E68] dark:from-[#3A2A1D] dark:via-[#2B1F15] dark:to-[#1B130C]",
  ink: "from-[#D8D3CB] via-[#A79E93] to-[#6B6259] dark:from-[#302C27] dark:via-[#24211D] dark:to-[#171411]",
  blush: "from-[#EBDBD5] via-[#D6BDB2] to-[#B08C7D] dark:from-[#3A2A25] dark:via-[#2B1F1B] dark:to-[#1B1310]"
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
