import { Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { Orchid } from "@/components/artwork";
import { LocalLink } from "@/components/locale";

export function Container({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function SectionHeading({
  eyebrow, title, text, align = "center", action
}: {
  eyebrow?: string; title: string; text?: string; align?: "center" | "left"; action?: React.ReactNode;
}) {
  return (
    <div className={cn("mb-10 flex flex-col gap-3", align === "center" ? "items-center text-center" : "items-start text-left")}>
      {eyebrow && <span className="text-[11px] font-semibold uppercase tracking-[0.3em] text-champagne">{eyebrow}</span>}
      <h2 className="font-serif text-3xl leading-tight text-ink sm:text-4xl dark:text-white">{title}</h2>
      {text && <p className={cn("max-w-2xl text-sm leading-relaxed text-muted dark:text-white/60", align === "center" && "mx-auto")}>{text}</p>}
      {action}
    </div>
  );
}

export function OrchidDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-4 text-champagne/70", className)} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-champagne/60" />
      <Orchid className="h-7 w-auto" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-champagne/60" />
    </div>
  );
}

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("h-3.5 w-3.5", i <= Math.round(rating) ? "fill-champagne text-champagne" : "text-ink/20 dark:text-white/20")} aria-hidden />
      ))}
    </span>
  );
}

export function ButtonLink({
  href, children, variant = "primary", className
}: {
  href: string; children: React.ReactNode; variant?: "primary" | "outline" | "ghost"; className?: string;
}) {
  const styles = {
    primary: "bg-ink text-white hover:bg-ink/85 dark:bg-champagne dark:text-ink dark:hover:bg-champagne-light",
    outline: "border border-ink/20 text-ink hover:border-ink/50 hover:bg-ink/5 dark:border-white/25 dark:text-white dark:hover:bg-white/10",
    ghost: "text-ink/70 hover:text-ink dark:text-white/70 dark:hover:text-white"
  };
  return (
    <LocalLink href={href} className={cn("inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne", styles[variant], className)}>
      {children}
    </LocalLink>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("text-[11px] font-semibold uppercase tracking-[0.3em] text-champagne", className)}>{children}</span>;
}
