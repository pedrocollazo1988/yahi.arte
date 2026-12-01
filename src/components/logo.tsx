import { cn } from "@/lib/utils";
import { Orchid } from "@/components/artwork";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-champagne/50 bg-ivory text-champagne dark:bg-white/5">
        <Orchid className="h-7 w-auto" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-script text-2xl text-ink dark:text-white">Yahi@rte</span>
          <span className="mt-1 font-serif text-[9px] uppercase tracking-[0.28em] text-muted dark:text-white/60">Decoración & Eventos</span>
        </span>
      )}
    </span>
  );
}
