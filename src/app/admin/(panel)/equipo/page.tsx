import { ShieldCheck, UserCheck, UserX } from "lucide-react";
import { requirePermission } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { adminT } from "@/lib/admin-i18n";
import { AdminCard, AdminPageHeader, AdminTable, Badge, StatCard } from "@/components/admin/ui";

export default async function TeamPage() {
  await requirePermission("team.view");
  const locale = await getAdminLocale();
  const [users, roles] = await Promise.all([
    prisma.user.findMany({ include: { role: true, _count: { select: { sessions: true } } }, orderBy: { createdAt: "asc" } }),
    prisma.role.findMany({ include: { _count: { select: { users: true, permissions: true } } }, orderBy: { createdAt: "asc" } })
  ]);
  const active = users.filter((user) => user.status === "ACTIVE").length;
  const withTwoFactor = users.filter((user) => user.twoFactorEnabled).length;
  const date = (value: Date | null) => value ? new Intl.DateTimeFormat(locale === "es" ? "es-CU" : "en", { dateStyle: "medium", timeStyle: "short" }).format(value) : "—";

  return (
    <div>
      <AdminPageHeader eyebrow={adminT(locale, "group.settings")} title={adminT(locale, "team.title")} text={adminT(locale, "team.subtitle")} />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label={adminT(locale, "team.users")} value={String(users.length)} icon={<UserCheck className="h-4 w-4" />} />
        <StatCard label={adminT(locale, "team.status")} value={String(active)} hint={locale === "es" ? "Cuentas activas" : "Active accounts"} icon={<ShieldCheck className="h-4 w-4" />} tone="copper" />
        <StatCard label="2FA" value={`${withTwoFactor}/${users.length}`} hint={locale === "es" ? "Con verificación en dos pasos" : "With two-step verification"} icon={<UserX className="h-4 w-4" />} tone="copper" />
      </div>

      <div className="mt-5">
        <AdminTable>
          <thead className="bg-ivory text-[10px] uppercase tracking-wide text-muted dark:bg-white/5 dark:text-white/55">
            <tr>
              <th className="px-4 py-3">{adminT(locale, "team.users")}</th>
              <th className="px-4 py-3">{adminT(locale, "team.role")}</th>
              <th className="px-4 py-3">{adminT(locale, "team.status")}</th>
              <th className="px-4 py-3">2FA</th>
              <th className="px-4 py-3">{adminT(locale, "team.lastLogin")}</th>
              <th className="px-4 py-3">{adminT(locale, "common.sessions")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/5 dark:divide-white/5">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-ivory/60 dark:hover:bg-white/5">
                <td className="px-4 py-3">
                  <p className="font-medium">{user.name}</p>
                  <p className="text-[11px] text-muted dark:text-white/55">{user.email}</p>
                </td>
                <td className="px-4 py-3"><Badge tone={user.role.key === "OWNER" ? "info" : "neutral"}>{locale === "es" ? user.role.nameEs : user.role.nameEn}</Badge></td>
                <td className="px-4 py-3"><Badge tone={user.status === "ACTIVE" ? "success" : "danger"}>{user.status}</Badge></td>
                <td className="px-4 py-3 text-xs">{user.twoFactorEnabled ? "✓" : "—"}</td>
                <td className="px-4 py-3 text-xs text-ink/65 dark:text-white/55">{date(user.lastLoginAt)}</td>
                <td className="px-4 py-3 text-xs">{user._count.sessions}</td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      </div>

      <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {roles.map((role) => (
          <AdminCard key={role.id}>
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg">{locale === "es" ? role.nameEs : role.nameEn}</h3>
              <Badge>{role.key}</Badge>
            </div>
            <p className="mt-2 text-xs text-muted dark:text-white/55">{role._count.users} usuarios · {role._count.permissions} permisos</p>
          </AdminCard>
        ))}
      </div>
    </div>
  );
}
