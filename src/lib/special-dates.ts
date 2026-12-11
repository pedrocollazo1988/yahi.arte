import "server-only";
import { prisma } from "@/lib/prisma";
import { brandEmail } from "@/lib/email-template";
import { sendEmail } from "@/lib/email";
import { site } from "@/lib/site";
import { todayCuba } from "@/lib/validation";

// Recordatorio de fechas especiales guardadas en «Mi cuenta»: un correo 7 días antes de cada fecha
// (cumpleaños, aniversarios…), una sola vez por año, con enlace al buscador de regalos.
const DAYS_BEFORE = 7;

export async function specialDateReminders() {
  const today = todayCuba();
  const [y, m, d] = today.split("-").map(Number);
  const target = new Date(Date.UTC(y, m - 1, d + DAYS_BEFORE));
  const month = target.getUTCMonth();
  const day = target.getUTCDate();
  const year = target.getUTCFullYear();

  const rows = await prisma.customerDate.findMany({
    where: { OR: [{ remindedYear: null }, { remindedYear: { lt: year } }], customer: { deletedAt: null, account: { isNot: null } } },
    include: { customer: { include: { account: true } } },
    take: 2000
  });
  const due = rows.filter((row) => row.date.getUTCMonth() === month && row.date.getUTCDate() === day).slice(0, 100);
  let sent = 0;
  for (const row of due) {
    const email = row.customer.account?.email || row.customer.email;
    if (!email) continue;
    const label = row.label || row.note || "tu fecha especial";
    const name = row.customer.account?.name || row.customer.name;
    const content = brandEmail({
      locale: "es",
      title: `Falta una semana: ${label}`,
      intro: `Hola${name ? ` ${name.split(" ")[0]}` : ""}, el ${day} de ${target.toLocaleDateString("es", { month: "long", timeZone: "UTC" })} es ${label}. Si pides ahora, lo preparamos y lo entregamos ese mismo día en Artemisa.`,
      action: { label: "Buscar un regalo", href: `${site.url}/es/regalo-ideal` },
      secondaryAction: { label: "Ver combos", href: `${site.url}/es/combos` },
      note: "Guardaste esta fecha en tu cuenta de Yahi@rte. Puedes quitarla en Mi cuenta → Fechas especiales."
    });
    const result = await sendEmail({ to: email, subject: `Falta una semana: ${label}`, html: content.html, text: content.text }).catch(() => ({ ok: false as const }));
    if (result.ok) {
      await prisma.customerDate.update({ where: { id: row.id }, data: { remindedYear: year } });
      sent += 1;
    }
  }
  return { due: due.length, sent };
}
