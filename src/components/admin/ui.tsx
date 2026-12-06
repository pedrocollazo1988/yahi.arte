import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/utils";
import type { Locale } from "@/lib/i18n";
import { statusLabel, statusTone } from "@/lib/status-labels";

export function AdminPageHeader({
  eyebrow,
  title,
  text,
  actions
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-copper">{eyebrow}</p>}
        <h1 className="mt-1 font-serif text-3xl text-ink dark:text-white sm:text-4xl">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-sm text-muted dark:text-white/55">{text}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function AdminCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("rounded-2xl border border-ink/8 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-night-raised", className)}>{children}</div>;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "copper"
}: {
  label: string;
  value: string;
  hint?: string;
  icon?: ReactNode;
  tone?: "copper" | "copper-deep" | "neutral" | "success" | "warning";
}) {
  const tones = {
    copper: "bg-copper/10 text-copper",
    "copper-deep": "bg-copper-deep/10 text-copper-deep",
    neutral: "bg-ink/5 text-ink dark:bg-white/10 dark:text-white",
    success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300",
    warning: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300"
  } as const;
  return (
    <div className="rounded-2xl border border-ink/8 bg-white p-4 shadow-sm dark:border-white/10 dark:bg-night-raised">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-muted dark:text-white/55">{label}</p>
        {icon && <span className={cn("grid h-9 w-9 place-items-center rounded-xl", tones[tone])}>{icon}</span>}
      </div>
      <p className="mt-3 font-serif text-2xl text-ink dark:text-white">{value}</p>
      {hint && <p className="mt-1 text-[11px] text-muted dark:text-white/55">{hint}</p>}
    </div>
  );
}

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "success" | "warning" | "danger" | "info" }) {
  const tones = {
    neutral: "bg-ink/5 text-ink/65 dark:bg-white/10 dark:text-white/60",
    success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300",
    warning: "bg-amber-50 text-amber-700 dark:bg-amber-900/20 dark:text-amber-300",
    danger: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300",
    info: "bg-copper/10 text-copper dark:bg-copper/15 dark:text-copper"
  };
  return <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide", tones[tone])}>{children}</span>;
}

export function StatusBadge({ status, locale }: { status: string; locale: Locale }) {
  return <Badge tone={statusTone(status)}>{statusLabel(status, locale)}</Badge>;
}

export function Money({ value, locale = "es" }: { value: number | string | { toString(): string }; locale?: Locale }) {
  return <span>{formatPrice(Number(value))}</span>;
}

export function EmptyState({ title, text }: { title: string; text?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/15 p-10 text-center dark:border-white/15">
      <p className="font-serif text-xl text-ink dark:text-white">{title}</p>
      {text && <p className="mt-2 text-sm text-muted dark:text-white/55">{text}</p>}
    </div>
  );
}

export function AdminTable({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-ink/8 bg-white dark:border-white/10 dark:bg-night-raised">
      <table className="w-full min-w-[720px] text-left text-sm">{children}</table>
    </div>
  );
}
