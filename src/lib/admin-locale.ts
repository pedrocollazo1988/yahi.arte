import { cookies } from "next/headers";
import { defaultLocale, isLocale, type Locale } from "@/lib/i18n";
import { ADMIN_COOKIE } from "@/lib/admin-i18n";

export async function getAdminLocale(): Promise<Locale> {
  const jar = await cookies();
  const value = jar.get(ADMIN_COOKIE)?.value;
  return value && isLocale(value) ? value : defaultLocale;
}
