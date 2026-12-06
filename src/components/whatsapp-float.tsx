"use client";

import { MessageCircle } from "lucide-react";
import { site } from "@/lib/site";
import { whatsappLink } from "@/lib/utils";
import { ui, tr, type Locale } from "@/lib/i18n";
import { track } from "@/lib/analytics";

export function WhatsAppFloat({ locale }: { locale: Locale }) {
  return (
    <a
      href={whatsappLink(locale === "es" ? "Hola Yahi@rte, quiero información sobre un regalo." : "Hi Yahi@rte, I'd like information about a gift.")}
      target="_blank" rel="noopener noreferrer"
      aria-label={tr(ui.common.whatsapp, locale)}
      onClick={() => track("whatsapp_click", { placement: "floating" })}
      className="group fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#128C7E] p-3.5 text-ivory shadow-soft transition duration-200 hover:scale-105 hover:bg-[#0E7468] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#128C7E]"
    >
      <MessageCircle className="h-6 w-6" aria-hidden />
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full bg-ink px-3 py-2 text-xs font-medium text-ivory opacity-0 shadow-soft transition group-hover:opacity-100 lg:block">
        {tr(ui.common.whatsapp, locale)}
      </span>
    </a>
  );
}
