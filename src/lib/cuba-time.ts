// Fechas y horas en Cuba (America/Havana cambia entre UTC-5 y UTC-4 según el horario de verano).

export const CUBA_TZ = "America/Havana";

/** Desfase de Cuba respecto a UTC en minutos para un instante dado (p. ej. -300). */
function offsetMinutes(at: Date) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: CUBA_TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(at);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - at.getTime()) / 60_000);
}

/** Convierte "AAAA-MM-DD" + "HH:MM" (hora de Cuba) a un Date en UTC. */
export function cubaToDate(ymd: string, hm = "00:00") {
  const [y, m, d] = ymd.split("-").map(Number);
  const [hh, mm] = hm.split(":").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, hh, mm));
  const first = offsetMinutes(guess);
  const candidate = new Date(guess.getTime() - first * 60_000);
  const second = offsetMinutes(candidate);
  return second === first ? candidate : new Date(guess.getTime() - second * 60_000);
}

export function cubaYmd(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: CUBA_TZ }).format(date);
}

export function cubaHm(date: Date) {
  return new Intl.DateTimeFormat("en-GB", { timeZone: CUBA_TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
}

/** Día de la semana (0 = domingo) de una fecha AAAA-MM-DD. */
export function weekday(ymd: string) {
  return new Date(`${ymd}T12:00:00Z`).getUTCDay();
}

export function addDaysYmd(ymd: string, days: number) {
  const date = new Date(`${ymd}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export const toMinutes = (hm: string) => {
  const [h, m] = hm.split(":").map(Number);
  return h * 60 + (m || 0);
};

export const fromMinutes = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

export function formatCubaDate(date: Date, locale: "es" | "en", withTime = false) {
  return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-US", { timeZone: CUBA_TZ, dateStyle: "full", ...(withTime ? { timeStyle: "short" } : {}) }).format(date);
}
