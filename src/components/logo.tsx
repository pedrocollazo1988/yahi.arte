import Image from "next/image";
import { cn } from "@/lib/utils";

const wordSizes = { sm: "h-9", md: "h-10", lg: "h-11" } as const;
const emblemSizes = { sm: "h-14 sm:h-16", md: "h-[4.5rem] sm:h-24", lg: "h-24 sm:h-28" } as const;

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
    // Logo de orquídeas en raster ligero (el SVG original pesa 260 KB).
    const img = (src: string, extra?: string) => (
      <Image
        src={src}
        alt="Yahi@rte Decoración & Eventos"
        width={390}
        height={400}
        priority={priority}
        sizes="(max-width: 640px) 80px, 120px"
        className={cn("w-auto shrink-0 object-contain", emblemSizes[size], imageClassName, extra)}
      />
    );
    return (
      <span className={cn("inline-flex shrink-0 items-center", className)}>
        {onDark ? img("/brand/logo-rosa-claro.webp") : (
          <>
            {img("/brand/logo-rosa.webp", "dark:hidden")}
            {img("/brand/logo-rosa-claro.webp", "hidden dark:block")}
          </>
        )}
      </span>
    );
  }
  return (
    <span className={cn("inline-flex items-center gap-2.5", onDark ? "text-ivory" : "text-ink dark:text-ivory", className)}>
      {onDark ? (
        <Image src="/logo-wordmark-cream.png" alt="Yahi@rte" width={1600} height={453} priority={priority} sizes="(max-width: 640px) 120px, 160px" className={cn("w-auto shrink-0 object-contain", wordSizes[size], imageClassName)} />
      ) : (
        <>
          <Image src="/logo-wordmark.png" alt="Yahi@rte" width={1600} height={453} priority={priority} sizes="(max-width: 640px) 120px, 160px" className={cn("w-auto shrink-0 object-contain dark:hidden", wordSizes[size], imageClassName)} />
          <Image src="/logo-wordmark-cream.png" alt="" aria-hidden width={1600} height={453} sizes="(max-width: 640px) 120px, 160px" className={cn("hidden w-auto shrink-0 object-contain dark:block", wordSizes[size], imageClassName)} />
        </>
      )}
      {withTagline && (
        <span aria-hidden className="hidden flex-col border-l border-current/20 pl-2.5 leading-none sm:flex">
          <span className="text-[8.5px] font-semibold uppercase tracking-[0.24em]">Decoración</span>
          <span className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.24em]">&amp; Eventos</span>
        </span>
      )}
    </span>
  );
}
