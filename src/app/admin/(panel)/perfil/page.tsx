import QRCode from "qrcode";
import { KeyRound, Laptop, ShieldCheck } from "lucide-react";
import { requireAuth, getSessions, setupTwoFactor } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminCard, AdminPageHeader, Badge } from "@/components/admin/ui";
import { ChangePasswordForm, DisableTwoFactorForm, EnableTwoFactorForm } from "@/components/admin/profile-forms";
import { revokeSessionAction, revokeOtherSessionsAction } from "@/app/admin/actions";

export default async function ProfilePage() {
  const auth = await requireAuth();
  const locale = await getAdminLocale();
  const [sessions, twoFactor] = await Promise.all([
    getSessions(auth.user.id, auth.session.id),
    prisma.twoFactor.findUnique({ where: { userId: auth.user.id } })
  ]);
  const setup = !auth.user.twoFactorEnabled ? await setupTwoFactor(auth.user.id) : null;
  const qr = setup?.uri ? await QRCode.toDataURL(setup.uri, { margin: 1, width: 240 }) : null;
  const date = (value: Date) => new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value);

  return (
    <div>
      <AdminPageHeader eyebrow={adminT(locale, "common.profile")} title={auth.user.name} text={auth.user.email} actions={<Badge tone="info">{locale === "es" ? auth.user.role.nameEs : auth.user.role.nameEn}</Badge>} />

      <div className="grid gap-5 xl:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><ShieldCheck className="h-4 w-4 text-copper" /> {adminT(locale, "profile.twoFactor")}</h2>
            <p className="mt-2 text-xs text-muted dark:text-white/55">{adminT(locale, "auth.twoFactorText")}</p>
            {auth.user.twoFactorEnabled ? (
              <>
                <p className="mt-3 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-200">{adminT(locale, "profile.twoFactorOn")}</p>
                <DisableTwoFactorForm locale={locale} />
              </>
            ) : setup && qr ? (
              <div className="mt-4">
                <div className="flex flex-col items-center gap-3 rounded-2xl border border-ink/8 p-4 dark:border-white/10">
                  <img src={qr} alt="Código QR para 2FA" className="h-40 w-40 rounded-xl bg-white p-2" />
                  <p className="text-[11px] text-muted dark:text-white/55">Escanea con Google Authenticator, Authy o 1Password.</p>
                  <code className="break-all rounded-lg bg-ivory px-2 py-1 text-[10px] dark:bg-white/5">{setup.secret}</code>
                </div>
                <EnableTwoFactorForm locale={locale} />
              </div>
            ) : null}
          </AdminCard>

          <AdminCard>
            <h2 className="flex items-center gap-2 font-serif text-xl"><KeyRound className="h-4 w-4 text-copper" /> {locale === "es" ? "Cambiar contraseña" : "Change password"}</h2>
            <ChangePasswordForm locale={locale} />
          </AdminCard>
        </div>

        <div className="space-y-5">
          <AdminCard>
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-serif text-xl"><Laptop className="h-4 w-4 text-copper" /> {adminT(locale, "profile.sessions")}</h2>
              <form action={revokeOtherSessionsAction}><button type="submit" className="text-[11px] font-semibold text-red-600 hover:underline dark:text-red-300">{adminT(locale, "profile.revokeAll")}</button></form>
            </div>
            <div className="mt-4 space-y-2">
              {sessions.map((session) => (
                <div key={session.id} className="rounded-xl border border-ink/8 p-3 dark:border-white/10">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{session.userAgent?.slice(0, 70) ?? "Dispositivo desconocido"}</p>
                      <p className="mt-1 text-[11px] text-muted dark:text-white/55">{session.location ?? "—"} · {session.ip ?? "—"}</p>
                      <p className="text-[11px] text-muted dark:text-white/55">{adminT(locale, "profile.lastSeen")}: {date(session.lastSeenAt)}</p>
                    </div>
                    {session.current ? <Badge tone="success">{adminT(locale, "profile.current")}</Badge> : (
                      <form action={revokeSessionAction}>
                        <input type="hidden" name="sessionId" value={session.id} />
                        <button type="submit" className="text-[11px] font-semibold text-red-600 hover:underline dark:text-red-300">{adminT(locale, "profile.revoke")}</button>
                      </form>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </AdminCard>

          <AdminCard>
            <h2 className="font-serif text-xl">{locale === "es" ? "Datos de la cuenta" : "Account details"}</h2>
            <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Nombre</dt><dd className="mt-1">{auth.user.name}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Email</dt><dd className="mt-1 break-all">{auth.user.email}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Rol</dt><dd className="mt-1">{locale === "es" ? auth.user.role.nameEs : auth.user.role.nameEn}</dd></div>
              <div><dt className="text-[10px] uppercase tracking-wide text-muted dark:text-white/50">Último acceso</dt><dd className="mt-1">{auth.user.lastLoginAt ? date(auth.user.lastLoginAt) : "—"}</dd></div>
            </dl>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
