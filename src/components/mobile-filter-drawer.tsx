"use client";

import { useEffect, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { LocalLink } from "@/components/locale";

export function MobileFilterDrawer({
  label,
  clearLabel,
  clearHref,
  showClear,
  children
}: {
  label: string;
  clearLabel: string;
  clearHref: string;
  showClear: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-4 text-sm font-semibold text-ink shadow-card lg:hidden dark:border-ivory/15 dark:bg-night-raised dark:text-ivory">
        <SlidersHorizontal className="h-4 w-4 text-orchid" strokeWidth={1.5} aria-hidden /> {label}
      </button>

      {open && <div className="fixed inset-0 z-[60] bg-ink/55 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <aside
        data-reveal
        className={
          open
            ? "fixed inset-x-0 bottom-0 top-16 z-[61] overflow-y-auto rounded-t-card border-t border-line bg-ivory p-5 shadow-soft lg:static lg:inset-auto lg:z-auto lg:block lg:overflow-visible lg:rounded-none lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none dark:border-ivory/10 dark:bg-night"
            : "hidden lg:block"
        }
      >
        <div className="mb-5 flex items-center justify-between lg:hidden">
          <span className="font-serif text-2xl text-ink dark:text-ivory">{label}</span>
          <button type="button" onClick={() => setOpen(false)} className="grid h-11 w-11 place-items-center rounded-full text-ink hover:bg-orchid-soft/60 dark:text-ivory dark:hover:bg-ivory/10" aria-label={label}>
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-6">{children}</div>

        {showClear && (
          <LocalLink href={clearHref} onClick={() => setOpen(false)} className="mt-6 inline-flex items-center gap-1 text-xs font-medium text-orchid dark:text-champagne">
            <X className="h-3 w-3" /> {clearLabel}
          </LocalLink>
        )}
      </aside>
    </>
  );
}
