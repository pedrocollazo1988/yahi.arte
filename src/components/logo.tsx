import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <Image
        src="/logo-mark.png"
        alt=""
        width={512}
        height={512}
        className="h-10 w-10 shrink-0 dark:invert"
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
