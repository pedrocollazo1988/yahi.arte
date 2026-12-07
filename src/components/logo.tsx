import Image from "next/image";
import { cn } from "@/lib/utils";

const wordSizes = { sm: "h-9", md: "h-10", lg: "h-11" } as const;
const emblemSizes = { sm: "h-12", md: "h-13", lg: "h-13 sm:h-16" } as const;

export function BrandEmblem({
  className,
  label = "Yahi@rte Decoración & Eventos"
}: {
  className?: string;
  label?: string;
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className={cn("logo-emblem-color text-primary dark:text-champagne", className)}
    />
  );
}

export function Logo({
  className,
  imageClassName,
  size = "md",
  onDark = false,
  variant = "wordmark",
  withTagline = true,
  priority = false
}: {
  className?: string;
  imageClassName?: string;
  size?: keyof typeof wordSizes;
  onDark?: boolean;
  variant?: "wordmark" | "emblem";
  withTagline?: boolean;
  priority?: boolean;
}) {
  if (variant === "emblem") {
    return (
      <span className={cn("inline-flex shrink-0 items-center", onDark ? "text-ivory" : "text-ink", className)}>
        <Image
          src={onDark ? "/yahiarte-logo-cream.svg" : "/yahiarte-logo-ink.svg"}
          alt="Yahi@rte Decoración & Eventos"
          width={2493}
          height={2560}
          priority={priority}
          sizes="(max-width: 640px) 64px, 80px"
          className={cn("w-auto shrink-0 object-contain", emblemSizes[size], imageClassName)}
        />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2.5", onDark ? "text-ivory" : "text-ink dark:text-ivory", className)}>
      <Image
        src={onDark ? "/logo-wordmark-cream.png" : "/logo-wordmark.png"}
        alt="Yahi@rte"
        width={1600}
        height={453}
        priority={priority}
        sizes="(max-width: 640px) 120px, 160px"
        className={cn("w-auto shrink-0 object-contain", wordSizes[size], imageClassName)}
      />
      {withTagline && (
        <span aria-hidden className="hidden flex-col border-l border-current/20 pl-2.5 leading-none sm:flex">
          <span className="text-[8.5px] font-semibold uppercase tracking-[0.24em]">Decoración</span>
          <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.24em]">&amp; Eventos</span>
        </span>
      )}
    </span>
  );
}
