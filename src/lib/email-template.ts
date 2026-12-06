import { site } from "@/lib/site";

type BrandEmailInput = {
  title: string;
  intro: string;
  code?: string;
  action?: { label: string; href: string };
  note?: string;
  locale?: "es" | "en";
};

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function brandEmail({ title, intro, code, action, note, locale = "es" }: BrandEmailInput) {
  const logo = `${site.url}/logo.png`;
  const t = locale === "es"
    ? {
        tagline: "Decoración & Eventos",
        hours: site.hours.es,
        address: site.address,
        help: "¿Necesitas ayuda? Escríbenos y te respondemos en menos de 24 horas laborables.",
        rights: "Recibes este correo porque solicitaste acceso o creaste una cuenta en Yahi@rte.",
        whatsapp: "WhatsApp",
        email: "Correo",
        web: "Visitar la tienda"
      }
    : {
        tagline: "Decor & Events",
        hours: site.hours.en,
        address: site.address,
        help: "Need help? Write to us and we will reply within 24 business hours.",
        rights: "You received this email because you requested access or created an account at Yahi@rte.",
        whatsapp: "WhatsApp",
        email: "Email",
        web: "Visit the store"
      };

  const codeBlock = code
    ? `<div style="margin:26px 0;padding:18px 20px;border:1px solid #E7C7B5;border-radius:14px;background:#FFF9F5;text-align:center">
        <p style="margin:0 0 8px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;color:#8A6A5B">${locale === "es" ? "Tu código" : "Your code"}</p>
        <p style="margin:0;font-family:Georgia,serif;font-size:34px;line-height:1;letter-spacing:9px;font-weight:700;color:#111111">${esc(code)}</p>
      </div>`
    : "";

  const actionBlock = action
    ? `<p style="margin:24px 0 0;text-align:center"><a href="${esc(action.href)}" style="display:inline-block;border-radius:999px;background:#A8326D;color:#FFF9F5;text-decoration:none;font-weight:700;font-size:14px;padding:13px 24px">${esc(action.label)}</a></p>`
    : "";

  const noteBlock = note
    ? `<p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:#77716B;text-align:center">${esc(note)}</p>`
    : "";

  const html = `<!doctype html>
<html lang="${locale}">
  <body style="margin:0;padding:0;background:#F7F4EE;color:#111111">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F7F4EE;padding:28px 12px">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E9E1D8;border-radius:20px;overflow:hidden">
          <tr><td style="padding:26px 28px 18px;text-align:center;border-bottom:1px solid #F0EAE3">
            <img src="${logo}" alt="Yahi@rte" width="92" height="95" style="display:block;margin:0 auto 8px;border:0;max-width:92px;height:auto" />
            <p style="margin:0;font-family:Georgia,serif;font-size:22px;color:#111111">Yahi@rte</p>
            <p style="margin:4px 0 0;font-size:10px;letter-spacing:.24em;text-transform:uppercase;color:#A8326D">${esc(t.tagline)}</p>
          </td></tr>
          <tr><td style="padding:28px 28px 26px;font-family:Arial,Helvetica,sans-serif">
            <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:25px;line-height:1.25;color:#111111">${esc(title)}</h1>
            <p style="margin:0;font-size:15px;line-height:1.65;color:#514B45">${esc(intro)}</p>
            ${codeBlock}
            ${actionBlock}
            ${noteBlock}
          </td></tr>
          <tr><td style="padding:20px 28px;background:#FBF8F4;border-top:1px solid #F0EAE3;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.7;color:#77716B">
            <p style="margin:0 0 6px">${esc(t.help)}</p>
            <p style="margin:0 0 4px"><strong style="color:#111111">${esc(t.address)}</strong> · ${esc(t.hours)}</p>
            <p style="margin:0 0 4px"><a href="mailto:${esc(site.email)}" style="color:#A8326D;text-decoration:none">${esc(site.email)}</a> · <a href="https://wa.me/${esc(site.whatsapp)}" style="color:#A8326D;text-decoration:none">${esc(t.whatsapp)} +${esc(site.whatsapp)}</a></p>
            <p style="margin:0 0 10px"><a href="${esc(site.url)}" style="color:#A8326D;text-decoration:none">${esc(t.web)}</a> · <a href="${esc(site.instagram)}" style="color:#A8326D;text-decoration:none">Instagram</a></p>
            <p style="margin:0;font-size:11px;color:#9A938C">${esc(t.rights)}</p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;

  const text = [
    title,
    "",
    intro,
    code ? `\n${locale === "es" ? "Código" : "Code"}: ${code}` : "",
    action ? `\n${action.label}: ${action.href}` : "",
    note ? `\n${note}` : "",
    "",
    `${site.name} · ${t.tagline}`,
    `${t.address} · ${t.hours}`,
    `${site.email} · WhatsApp +${site.whatsapp}`,
    site.url
  ].filter(Boolean).join("\n");

  return { html, text };
}
