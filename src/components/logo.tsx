import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        aria-hidden
        className="h-10 w-10 shrink-0 bg-gradient-to-br from-candy to-grape dark:from-[#FF6BB5] dark:to-[#A78BFA]"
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
            className="h-8 w-auto dark:invert"
          />
          <span className="mt-1 font-serif text-[8px] uppercase tracking-[0.3em] text-muted dark:text-white/60">
            Decoración & Eventos
          </span>
        </span>
      )}
    </span>
  );
}
