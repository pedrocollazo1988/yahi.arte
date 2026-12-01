type OrderRecord = Record<string, unknown> & { id: string };
type EventRecord = Record<string, unknown> & { name: string };

type Database = {
  orders: OrderRecord[];
  requests: EventRecord[];
  subscribers: { email: string; locale?: string; source?: string; date: string }[];
  messages: Record<string, unknown>[];
};

const globalStore = globalThis as unknown as { __yahiDb?: Database };

export const db: Database =
  globalStore.__yahiDb ??
  (globalStore.__yahiDb = { orders: [], requests: [], subscribers: [], messages: [] });

export const isEmail = (value: unknown) =>
  typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
