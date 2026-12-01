import { requireAuth } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { prisma } from "@/lib/prisma";
import { ThemeProvider } from "@/components/theme-provider";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const auth = await requireAuth();
  const locale = await getAdminLocale();
  const [notificationCount, taskCount] = await Promise.all([
    prisma.notification.count({ where: { userId: auth.user.id, readAt: null } }),
    prisma.task.count({ where: { assigneeId: auth.user.id, status: { in: ["TODO", "IN_PROGRESS"] } } })
  ]);

  return (
    <ThemeProvider>
      <AdminShell
        user={{
          name: auth.user.name,
          email: auth.user.email,
          role: locale === "es" ? auth.user.role.nameEs : auth.user.role.nameEn,
          roleKey: auth.roleKey
        }}
        permissions={[...auth.permissionKeys]}
        locale={locale}
        notificationCount={notificationCount}
        taskCount={taskCount}
      >
        {children}
      </AdminShell>
    </ThemeProvider>
  );
}
