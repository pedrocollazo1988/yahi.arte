"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

// GA4 solo se carga si el cliente aceptó las cookies en el aviso (o al aceptarlas, sin recargar).
// Sin consentimiento no se descarga nada de Google.
export function AnalyticsScript() {
  const id = process.env.NEXT_PUBLIC_GA_ID;
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const read = () => {
      try { setAllowed(localStorage.getItem("yahi-cookie-consent") === "accepted"); } catch { setAllowed(false); }
    };
    read();
    window.addEventListener("yahi-consent", read);
    return () => window.removeEventListener("yahi-consent", read);
  }, []);

  if (!id || !allowed) return null;
  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${id}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${id}',{anonymize_ip:true});`}
      </Script>
    </>
  );
}
