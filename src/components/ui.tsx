import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Orchid } from "@/components/artwork";
import { LocalLink } from "@/components/locale";

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[84rem] px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function SectionHeading({
  eyebrow, title, text, align = "center", action, index
}: {
  eyebrow?: string; title: string; text?: string; align?: "center" | "left"; action?: React.ReactNode; index?: string;
}) {
  return (
    <div data-reveal className={cn("mb-10 flex flex-col gap-4 sm:mb-12", align === "center" ? "items-center text-center" : "items-start text-left")}>
      {(index || eyebrow) && (
        <div className={cn("flex items-center gap-3", align === "center" && "justify-center")}>
          {index && <span className="num-editorial">{index}</span>}
          {index && eyebrow && <span className="h-px w-6 bg-champagne/70" aria-hidden />}
          {eyebrow && <span className="eyebrow-plain text-mauve-deep dark:text-champagne">{eyebrow}</span>}
        </div>
      )}
      <h2 className={cn("section-title max-w-[22ch]", align === "center" && "mx-auto")}>{title}</h2>
      {text && <p className={cn("max-w-reading text-[15px] leading-relaxed text-muted sm:text-base dark:text-ivory/65", align === "center" && "mx-auto")}>{text}</p>}
      {action}
    </div>
  );
}

export function OrchidDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-5 text-champagne", className)} aria-hidden>
      <span className="h-px w-16 bg-champagne/45 sm:w-24" />
      <Orchid className="h-8 w-auto text-champagne" strokeWidth={1.1} />
      <span className="h-px w-16 bg-champagne/45 sm:w-24" />
    </div>
  );
}

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("h-3 w-3", i <= Math.round(rating) ? "fill-champagne-deep text-champagne-deep" : "text-ink/20 dark:text-ivory/20")} aria-hidden />
      ))}
    </span>
  );
}

export function ButtonLink({
  href, children, variant = "primary", className
}: {
  href: string; children: React.ReactNode; variant?: "primary" | "outline" | "glass" | "light" | "ghost"; className?: string;
}) {
  const styles = {
    primary: "btn-primary",
    outline: "btn-outline",
    glass: "border border-ivory/40 bg-transparent text-ivory hover:border-ivory/80 hover:bg-ivory/10",
    light: "bg-ivory text-forest-deep hover:bg-white",
    ghost: "btn-ghost"
  };
  return (
    <LocalLink
      href={href}
      className={cn(
        "btn",
        styles[variant],
        variant === "ghost" && "min-h-0 gap-1.5 px-0 py-0 text-sm",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mauve",
        className
      )}
    >
      {children}
    </LocalLink>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("eyebrow-plain text-mauve-deep dark:text-champagne", className)}>{children}</span>;
}
