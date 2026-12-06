"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { LocalLink } from "@/components/locale";
import { cn } from "@/lib/utils";

export function FooterColumn({ title, items }: { title: string; items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-ivory/10 lg:border-0">
      <h3 className="m-0">
        <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} className="flex min-h-11 w-full items-center justify-between py-4 text-left lg:pointer-events-none lg:py-0">
          <span className="font-serif text-xl text-ivory">{title}</span>
          <ChevronDown className={cn("h-4 w-4 text-champagne transition lg:hidden", open && "rotate-180")} strokeWidth={1.5} aria-hidden />
        </button>
      </h3>
      <ul className={cn("space-y-3 pb-4 text-sm text-ivory/60 lg:mt-4 lg:block lg:pb-0", open ? "block" : "hidden")}>
        {items.map((item) => (
          <li key={item.href}><LocalLink href={item.href} className="transition hover:text-champagne">{item.label}</LocalLink></li>
        ))}
      </ul>
    </div>
  );
}
