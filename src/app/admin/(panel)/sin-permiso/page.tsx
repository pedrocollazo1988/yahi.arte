import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { requireAuth } from "@/lib/auth";
import { getAdminLocale } from "@/lib/admin-locale";
import { adminT } from "@/lib/admin-i18n";
import { AdminCard, AdminPageHeader } from "@/components/admin/ui";

export default async function ForbiddenPage() {
  await requireAuth();
  const locale = await getAdminLocale();
  return (
    <div>
      <AdminPageHeader eyebrow="403" title={adminT(locale, "forbidden.title")} text={adminT(locale, "forbidden.text")} />
      <AdminCard className="max-w-xl">
        <ShieldAlert className="h-8 w-8 text-amber-500" />
        <p className="mt-3 text-sm text-muted dark:text-white/50">{adminT(locale, "forbidden.text")}</p>
        <Link href="/admin" className="mt-4 inline-flex rounded-full bg-gradient-to-r from-candy to-grape px-4 py-2 text-xs font-semibold text-white">{adminT(locale, "nav.dashboard")}</Link>
      </AdminCard>
    </div>
  );
}
