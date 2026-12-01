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
  champagne: "from-[#f6ecdb] via-[#eedcc0] to-[#ddc29a] dark:from-[#2b2319] dark:via-[#241d15] dark:to-[#1b1610]",
  rose: "from-[#f9e8ec] via-[#f0cfd8] to-[#e2b3c2] dark:from-[#2b1e22] dark:via-[#241a1e] dark:to-[#1b1417]",
  sage: "from-[#edf1e8] via-[#dbe4d2] to-[#c2d0b5] dark:from-[#20261d] dark:via-[#1b2119] dark:to-[#151a13]",
  sand: "from-[#f6f0e7] via-[#ecdfcb] to-[#dcc8ad] dark:from-[#28231c] dark:via-[#211d17] dark:to-[#191612]",
  ink: "from-[#3a3a3a] via-[#262626] to-[#111111] dark:from-[#242424] dark:via-[#1a1a1a] dark:to-[#0d0d0d]",
  blush: "from-[#fbf0f2] via-[#f4dde2] to-[#e8c6cf] dark:from-[#2b2023] dark:via-[#231a1d] dark:to-[#1a1416]"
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
