import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false, onDark = false }: { className?: string; compact?: boolean; onDark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className={cn("h-10 w-10 shrink-0", onDark ? "bg-ivory" : "bg-ink dark:bg-ivory")}
        style={{
          WebkitMaskImage: "url(/logo-mark.png)",
          maskImage: "url(/logo-mark.png)",
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center"
        }}
      />
      {!compact && (
        <span className="flex flex-col leading-none">
          <Image
            src="/logo-wordmark.png"
            alt="Yahi@rte"
            width={1600}
            height={453}
            className={cn("h-8 w-auto", onDark ? "invert" : "dark:invert")}
          />
          <span className={cn("mt-1 font-serif text-[8px] uppercase tracking-[0.3em]", onDark ? "text-white/60" : "text-muted dark:text-white/60")}>
            Decoración & Eventos
          </span>
        </span>
      )}
    </span>
  );
}
