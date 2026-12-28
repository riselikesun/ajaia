import { vi } from "vitest";
import { createDb, type AppDatabase } from "@/db";
import { ensureDbReady } from "@/db/seed";

const cookieJar = new Map<string, string>();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value !== undefined ? { name, value } : undefined;
    },
    getAll: () =>
      Array.from(cookieJar.entries()).map(([name, value]) => ({ name, value })),
    has: (name: string) => cookieJar.has(name),
    set: (name: string, value: string) => {
      cookieJar.set(name, value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
}));

const globalDbState = globalThis as unknown as {
  __ajaiaDb?: AppDatabase;
  __ajaiaDbReadyPromise?: Promise<void>;
};

/**
 * Resets cookies and initializes a fresh, seeded :memory: SQLite DB for each route test.
 */
export async function setupRouteTestContext(): Promise<AppDatabase> {
  cookieJar.clear();
  if (globalDbState.__ajaiaDb) {
    globalDbState.__ajaiaDb.$client.close();
  }
  const db = createDb(":memory:");
  globalDbState.__ajaiaDb = db;
  globalDbState.__ajaiaDbReadyPromise = undefined;
  await ensureDbReady();
  return db;
}

export function clearTestCookies(): void {
  cookieJar.clear();
}

export function getTestCookie(name: string): string | undefined {
  return cookieJar.get(name);
}

export function jsonRequest(
  url: string,
  method: string,
  body?: unknown
): Request {
  return new Request(url, {
    method,
    headers: { "content-type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export async function loginAsSeededUser(email: string): Promise<void> {
  const { POST } = await import("@/app/api/auth/login/route");
  const res = await POST(
    jsonRequest("http://localhost/api/auth/login", "POST", {
      email,
      password: "password123",
    })
  );
  if (res.status !== 200) {
    throw new Error(`Failed to login test user ${email}: ${res.status}`);
  }
}
