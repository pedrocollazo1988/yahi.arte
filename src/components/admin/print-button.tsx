"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="inline-flex h-9 items-center gap-2 rounded-full border border-ink/10 bg-white px-3 text-xs font-semibold dark:border-white/10 dark:bg-white/5">
      <Printer className="h-3.5 w-3.5" /> Imprimir
    </button>
  );
}
