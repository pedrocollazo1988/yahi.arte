import "server-only";
import { prisma } from "@/lib/prisma";
import { decryptSecret, encryptSecret } from "@/lib/smtp";
import { site } from "@/lib/site";

// Conexión con el Google Calendar del negocio. La dueña conecta su cuenta una vez desde
// Panel → Citas → Google Calendar; se guarda solo el refresh token, cifrado con AUTH_SECRET.
// Cada cita crea un evento con el cliente como invitado y sendUpdates=all, así Google avisa a los dos.

const KEY = "googleCalendar";
const SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/calendar.events",
  "https://www.googleapis.com/auth/calendar.freebusy"
];

export type GoogleCalendarSettings = { refreshTokenEnc?: string; calendarId: string; email?: string; connectedAt?: string; lastError?: string | null };

export const clientId = () => process.env.GOOGLE_CALENDAR_CLIENT_ID || process.env.GOOGLE_CLIENT_ID || "";
const clientSecret = () => process.env.GOOGLE_CALENDAR_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET || "";
export const calendarRedirectUri = () => `${site.url}/api/admin/google-calendar/callback`;
export const googleCalendarConfigured = () => Boolean(clientId() && clientSecret());

export async function getCalendarSettings(): Promise<GoogleCalendarSettings> {
  try {
    const row = await prisma.setting.findUnique({ where: { key: KEY } });
    const value = (row?.value ?? {}) as Partial<GoogleCalendarSettings>;
    return { calendarId: value.calendarId || "primary", refreshTokenEnc: value.refreshTokenEnc, email: value.email, connectedAt: value.connectedAt, lastError: value.lastError ?? null };
  } catch {
    return { calendarId: "primary" };
  }
}

async function saveSettings(value: GoogleCalendarSettings) {
  const json = JSON.parse(JSON.stringify(value));
  await prisma.setting.upsert({ where: { key: KEY }, update: { value: json }, create: { key: KEY, value: json } });
}

export async function calendarConnected() {
  const settings = await getCalendarSettings();
  return Boolean(settings.refreshTokenEnc && googleCalendarConfigured());
}

export function authUrl(state: string) {
  const params = new URLSearchParams({
    client_id: clientId(),
    redirect_uri: calendarRedirectUri(),
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

export async function connectWithCode(code: string) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: clientId(), client_secret: clientSecret(), redirect_uri: calendarRedirectUri(), grant_type: "authorization_code" })
  });
  const data = (await response.json()) as { refresh_token?: string; access_token?: string; id_token?: string; error?: string };
  if (!response.ok || !data.refresh_token) throw new Error(data.error || "Google no devolvió el permiso sin conexión. Vuelve a conectar.");
  let email: string | undefined;
  if (data.id_token) {
    try { email = JSON.parse(Buffer.from(data.id_token.split(".")[1], "base64url").toString("utf8")).email; } catch {}
  }
  const current = await getCalendarSettings();
  await saveSettings({ calendarId: current.calendarId || "primary", refreshTokenEnc: encryptSecret(data.refresh_token), email, connectedAt: new Date().toISOString(), lastError: null });
  return { email };
}

export async function disconnectCalendar() {
  const current = await getCalendarSettings();
  if (current.refreshTokenEnc) {
    try {
      await fetch(`https://oauth2.googleapis.com/revoke?token=${encodeURIComponent(decryptSecret(current.refreshTokenEnc))}`, { method: "POST" });
    } catch {}
  }
  await saveSettings({ calendarId: current.calendarId || "primary", lastError: null });
}

export async function setCalendarId(calendarId: string) {
  const current = await getCalendarSettings();
  await saveSettings({ ...current, calendarId: calendarId.trim() || "primary" });
}

let cachedToken: { value: string; expires: number } | null = null;

async function accessToken() {
  if (cachedToken && cachedToken.expires > Date.now() + 60_000) return cachedToken.value;
  const settings = await getCalendarSettings();
  if (!settings.refreshTokenEnc || !googleCalendarConfigured()) return null;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ refresh_token: decryptSecret(settings.refreshTokenEnc), client_id: clientId(), client_secret: clientSecret(), grant_type: "refresh_token" })
  });
  const data = (await response.json()) as { access_token?: string; expires_in?: number; error?: string };
  if (!response.ok || !data.access_token) {
    await saveSettings({ ...settings, lastError: `No se pudo renovar el acceso (${data.error ?? response.status}). Vuelve a conectar Google Calendar.` });
    return null;
  }
  cachedToken = { value: data.access_token, expires: Date.now() + (data.expires_in ?? 3600) * 1000 };
  if (settings.lastError) await saveSettings({ ...settings, lastError: null });
  return cachedToken.value;
}

async function api(path: string, init: RequestInit = {}) {
  const token = await accessToken();
  if (!token) return null;
  const response = await fetch(`https://www.googleapis.com/calendar/v3${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(12_000)
  });
  if (response.status === 204) return {};
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(`Google Calendar ${response.status}: ${JSON.stringify(data).slice(0, 300)}`);
  return data as Record<string, unknown>;
}

// La consulta a Google se guarda 3 minutos: el calendario de la web se abre rápido aunque Google tarde,
// y se borra en cuanto la web crea, cambia o cancela una cita.
const BUSY_TTL = 3 * 60_000;
const busyCache = new Map<string, { at: number; value: { start: Date; end: Date }[] }>();
const clearBusyCache = () => busyCache.clear();

/** Intervalos ocupados en el calendario del negocio (para no ofrecer esos huecos). */
export async function busyIntervals(from: Date, to: Date): Promise<{ start: Date; end: Date }[]> {
  const key = `${from.getTime()}-${to.getTime()}`;
  const hit = busyCache.get(key);
  if (hit && Date.now() - hit.at < BUSY_TTL) return hit.value;
  const value = await fetchBusy(from, to);
  if (busyCache.size > 200) busyCache.clear();
  busyCache.set(key, { at: Date.now(), value });
  return value;
}

async function fetchBusy(from: Date, to: Date): Promise<{ start: Date; end: Date }[]> {
  try {
    const settings = await getCalendarSettings();
    const data = await api("/freeBusy", { method: "POST", body: JSON.stringify({ timeMin: from.toISOString(), timeMax: to.toISOString(), timeZone: "America/Havana", items: [{ id: settings.calendarId || "primary" }] }) });
    if (!data) return [];
    const calendars = (data.calendars ?? {}) as Record<string, { busy?: { start: string; end: string }[] }>;
    return Object.values(calendars).flatMap((calendar) => (calendar.busy ?? []).map((item) => ({ start: new Date(item.start), end: new Date(item.end) })));
  } catch (error) {
    console.error("[google-calendar] freeBusy", error);
    return [];
  }
}

export type CalendarEventInput = {
  summary: string;
  description: string;
  location?: string;
  allDay: boolean;
  startDate: string;
  endDate: string;
  start: Date;
  end: Date;
  attendeeEmail: string;
  attendeeName: string;
  tentative?: boolean;
};

function body(input: CalendarEventInput) {
  return {
    summary: input.summary,
    description: input.description,
    location: input.location,
    status: input.tentative ? "tentative" : "confirmed",
    start: input.allDay ? { date: input.startDate } : { dateTime: input.start.toISOString(), timeZone: "America/Havana" },
    end: input.allDay ? { date: input.endDate } : { dateTime: input.end.toISOString(), timeZone: "America/Havana" },
    attendees: [{ email: input.attendeeEmail, displayName: input.attendeeName }],
    reminders: { useDefault: false, overrides: [{ method: "email", minutes: 24 * 60 }, { method: "popup", minutes: 60 }] }
  };
}

export async function createCalendarEvent(input: CalendarEventInput) {
  clearBusyCache();
  const settings = await getCalendarSettings();
  const data = await api(`/calendars/${encodeURIComponent(settings.calendarId || "primary")}/events?sendUpdates=all`, { method: "POST", body: JSON.stringify(body(input)) });
  return data ? String(data.id ?? "") || null : null;
}

export async function updateCalendarEvent(eventId: string, input: CalendarEventInput) {
  clearBusyCache();
  const settings = await getCalendarSettings();
  await api(`/calendars/${encodeURIComponent(settings.calendarId || "primary")}/events/${encodeURIComponent(eventId)}?sendUpdates=all`, { method: "PATCH", body: JSON.stringify(body(input)) });
}

export async function cancelCalendarEvent(eventId: string) {
  clearBusyCache();
  const settings = await getCalendarSettings();
  await api(`/calendars/${encodeURIComponent(settings.calendarId || "primary")}/events/${encodeURIComponent(eventId)}?sendUpdates=all`, { method: "DELETE" });
}
