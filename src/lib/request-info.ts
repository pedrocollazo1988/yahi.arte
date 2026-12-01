import { headers } from "next/headers";

export type RequestInfo = {
  ip: string | null;
  userAgent: string | null;
  location: string | null;
};

export async function getRequestInfo(): Promise<RequestInfo> {
  const head = await headers();
  const forwarded = head.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || head.get("x-real-ip") || null;
  const userAgent = head.get("user-agent") || null;
  const city = head.get("x-vercel-ip-city");
  const country = head.get("x-vercel-ip-country");
  const location = [city, country].filter(Boolean).join(", ") || null;
  return { ip, userAgent, location };
}
