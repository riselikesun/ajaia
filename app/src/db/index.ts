import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

export type AppDatabase = LibSQLDatabase<typeof schema> & {
  $client: Client;
};

/**
 * Creates a Drizzle libSQL client instance (useful both in runtime and isolated tests).
 */
export function createDb(url: string, authToken?: string): AppDatabase {
  const client = createClient({
    url,
    authToken: authToken || undefined,
  });
  return drizzle(client, { schema });
}

const globalForDb = globalThis as unknown as {
  __ajaiaDb?: AppDatabase;
};

/**
 * Returns the shared application database singleton.
 */
export function getDb(): AppDatabase {
  if (!globalForDb.__ajaiaDb) {
    const url = process.env.DATABASE_URL?.trim() || "file:./local.db";
    const authToken = process.env.DATABASE_AUTH_TOKEN?.trim() || undefined;
    globalForDb.__ajaiaDb = createDb(url, authToken);
  }
  return globalForDb.__ajaiaDb;
}

