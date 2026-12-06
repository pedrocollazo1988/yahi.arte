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
    <div data-reveal className={cn("mb-10 flex flex-col gap-3", align === "center" ? "items-center text-center" : "items-start text-left")}>
      {eyebrow && <span className="text-gradient text-[11px] font-semibold uppercase tracking-[0.3em]">{eyebrow}</span>}
      <h2 className="font-serif text-[1.9rem] leading-[1.05] tracking-[-0.01em] text-ink sm:text-4xl lg:text-[2.75rem] dark:text-ivory">{title}</h2>
      <span className={cn("h-px w-16 bg-champagne", align === "center" && "mx-auto")} />
      {text && <p className={cn("max-w-[65ch] text-base leading-relaxed text-muted dark:text-ivory/65", align === "center" && "mx-auto")}>{text}</p>}
      {action}
    </div>
  );
}

export function OrchidDivider({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-4 text-copper", className)} aria-hidden>
      <span className="h-px w-16 bg-gradient-to-r from-transparent via-copper/60 to-transparent" />
      <Orchid className="h-7 w-auto" />
      <span className="h-px w-16 bg-gradient-to-l from-transparent via-copper/60 to-transparent" />
    </div>
  );
}

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" className={cn("inline-flex items-center gap-0.5", className)} aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("h-3.5 w-3.5", i <= Math.round(rating) ? "fill-champagne-deep text-champagne-deep" : "text-ink/20 dark:text-ivory/20")} aria-hidden />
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
    primary: "bg-orchid text-ivory shadow-[0_14px_34px_-18px_rgba(168,50,109,.9)] hover:bg-orchid-hover active:bg-orchid-active dark:bg-ivory dark:text-ink dark:hover:bg-blush",
    outline: "border border-line bg-transparent text-ink hover:border-orchid hover:bg-orchid-soft/45 active:bg-orchid-soft/70 dark:border-ivory/25 dark:text-ivory dark:hover:border-ivory/60 dark:hover:bg-ivory/10",
    glass: "border border-ivory/40 bg-ivory/10 text-ivory backdrop-blur-md hover:border-ivory/70 hover:bg-ivory/20",
    light: "bg-ivory text-ink shadow-[0_14px_34px_-20px_rgba(43,26,51,.65)] hover:bg-blush active:bg-orchid-soft",
    ghost: "text-ink/70 hover:text-orchid dark:text-ivory/70 dark:hover:text-champagne"
  };
  return (
    <LocalLink href={href} className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-medium transition duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orchid", styles[variant], className)}>
      {children}
    </LocalLink>
  );
}

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("text-gradient text-[11px] font-semibold uppercase tracking-[0.3em]", className)}>{children}</span>;
}
