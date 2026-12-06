import {
  Baby, Briefcase, CakeSlice, CircleDot, Coffee, Crown, Flame, Flower2, Frame, Gem,
  Gift, Heart, Mail, PartyPopper, ShoppingBasket, Smile, Sparkles, Wine
} from "lucide-react";
import type { IconName } from "@/data";

const map = {
  flower: Flower2, gift: Gift, cake: CakeSlice, heart: Heart, sparkles: Sparkles,
  wine: Wine, coffee: Coffee, balloon: PartyPopper, frame: Frame, gem: Gem,
  baby: Baby, briefcase: Briefcase, candle: Flame, teddy: Smile, basket: ShoppingBasket,
  card: Mail, crown: Crown, ring: CircleDot
} as const;

export function Icon({ name, className, strokeWidth = 1.5 }: { name: IconName; className?: string; strokeWidth?: number }) {
  const Component = map[name] ?? Sparkles;
  return <Component className={className} strokeWidth={strokeWidth} aria-hidden />;
}
