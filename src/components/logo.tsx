import { cn } from "@/lib/utils";

const wordSizes = { sm: "h-7", md: "h-8", lg: "h-9 sm:h-10" } as const;
const emblemSizes = { sm: "h-8", md: "h-12", lg: "h-20" } as const;

export function Logo({
  className,
  size = "md",
  onDark = false,
  variant = "wordmark",
  withTagline = true
}: {
  className?: string;
  size?: keyof typeof wordSizes;
  onDark?: boolean;
  variant?: "wordmark" | "emblem";
  withTagline?: boolean;
}) {
  if (variant === "emblem") {
    return (
      <span
        role="img"
        aria-label="Yahi@rte Decoración & Eventos"
        className={cn("logo-emblem shrink-0", emblemSizes[size], onDark ? "text-ivory" : "text-ink dark:text-ivory", className)}
      />
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5", onDark ? "text-ivory" : "text-ink dark:text-ivory", className)}>
      <span
        role="img"
        aria-label="Yahi@rte"
        className={cn("logo-wordmark shrink-0", wordSizes[size])}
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
