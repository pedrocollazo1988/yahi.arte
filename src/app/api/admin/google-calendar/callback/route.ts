import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import { connectWithCode } from "@/lib/google-calendar";
import { logAudit } from "@/lib/audit";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await getAuth();
  if (!auth || !hasPermission(auth, "settings.edit")) return NextResponse.redirect(`${site.url}/admin/login`);
  const url = new URL(request.url);
  const jar = await cookies();
  const expected = jar.get("yahi_gcal_state")?.value;
  jar.delete("yahi_gcal_state");
  const back = (query: string) => NextResponse.redirect(`${site.url}/admin/citas?tab=google&${query}`);
  if (url.searchParams.get("error")) return back("error=denied");
  if (!expected || url.searchParams.get("state") !== expected) return back("error=state");
  const code = url.searchParams.get("code");
  if (!code) return back("error=denied");
  try {
    const { email } = await connectWithCode(code);
    await logAudit({ userId: auth.user.id, actorEmail: auth.user.email, module: "settings", action: "google_calendar_connected", entity: "googleCalendar", after: { email } });
    return back("connected=1");
  } catch (error) {
    console.error("[google-calendar] callback", error);
    return back("error=token");
  }
}
