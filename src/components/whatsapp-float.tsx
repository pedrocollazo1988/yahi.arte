import { MessageCircle } from "lucide-react";
import { site } from "@/lib/site";
import { whatsappLink } from "@/lib/utils";
import { ui, tr, type Locale } from "@/lib/i18n";

export function WhatsAppFloat({ locale }: { locale: Locale }) {
  return (
    <a
      href={whatsappLink(locale === "es" ? "Hola Yahi@rte, quiero información sobre un regalo." : "Hi Yahi@rte, I'd like information about a gift.")}
      target="_blank" rel="noopener noreferrer"
      aria-label={tr(ui.common.whatsapp, locale)}
      className="fixed bottom-5 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-copper-solid p-3.5 text-white shadow-soft transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-copper"
    >
      <MessageCircle className="h-6 w-6" aria-hidden />
    </a>
  );
}
