import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "h-10 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 text-sm text-ink outline-none ring-copper/25 transition placeholder:text-muted focus:ring-4 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/35";

export const textareaClass =
  "min-h-24 w-full rounded-xl border border-ink/10 bg-ivory/70 px-3 py-2 text-sm text-ink outline-none ring-copper/25 transition placeholder:text-muted focus:ring-4 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-white/35";

export const labelClass = "block text-xs font-semibold text-ink/65 dark:text-white/55";
export const helpClass = "mt-1 text-[11px] leading-4 text-muted dark:text-white/50";
export const buttonClass =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-copper-solid px-5 text-xs font-semibold text-white transition hover:bg-copper-deep disabled:opacity-50";
export const buttonGhostClass =
  "inline-flex h-9 items-center justify-center gap-2 rounded-full border border-ink/10 bg-white px-3 text-xs font-semibold text-ink/70 transition hover:border-copper/40 hover:text-copper dark:border-white/10 dark:bg-white/5 dark:text-white/65";

export function Field({
  label,
  children,
  hint,
  className
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  className?: string;
}) {
  return (
    <label className={cn(labelClass, className)}>
      {label}
      <div className="mt-1">{children}</div>
      {hint && <p className={helpClass}>{hint}</p>}
    </label>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cn(fieldClass, props.className)} />;
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={cn(fieldClass, props.className)} />;
}

export function Textarea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={cn(textareaClass, props.className)} />;
}

export function Checkbox({ label, ...props }: ComponentProps<"input"> & { label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm text-ink/70 dark:text-white/65">
      <input {...props} type="checkbox" className="h-4 w-4 rounded border-ink/20 accent-copper-solid" />
      {label}
    </label>
  );
}

export function FormActions({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2 pt-1">{children}</div>;
}

export function Notice({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "success" | "error" }) {
  const styles = {
    info: "border-copper/20 bg-copper/5 text-copper-deep dark:text-copper",
    success: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-900/20 dark:text-emerald-300",
    error: "border-red-200 bg-red-50 text-red-700 dark:border-red-900/40 dark:bg-red-900/20 dark:text-red-300"
  };
  return <div className={cn("rounded-xl border px-3 py-2 text-xs leading-5", styles[tone])}>{children}</div>;
}

export function SectionHeader({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-serif text-xl text-ink dark:text-white">{title}</h2>
        {text && <p className="mt-1 text-xs text-muted dark:text-white/55">{text}</p>}
      </div>
      {action}
    </div>
  );
}
