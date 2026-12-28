import { count } from "drizzle-orm";
import { hashPassword } from "@/lib/password";
import { getDb, type AppDatabase } from "./index";
import { documentShares, documents, users } from "./schema";

const SCHEMA_STATEMENTS = [
  "PRAGMA foreign_keys = ON",
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS documents (
    id TEXT PRIMARY KEY NOT NULL,
    title TEXT NOT NULL,
    content_html TEXT NOT NULL,
    owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS document_shares (
    id TEXT PRIMARY KEY NOT NULL,
    document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS document_shares_doc_user_idx
    ON document_shares (document_id, user_id)`,
];

const SEEDED_PASSWORD = "password123";

const SEEDED_USERS = [
  {
    id: "user_alice",
    name: "Alice Chen",
    email: "alice@riselikesun.com",
  },
  {
    id: "user_bob",
    name: "Bob Patel",
    email: "bob@riselikesun.com",
  },
  {
    id: "user_carol",
    name: "Carol Kim",
    email: "carol@riselikesun.com",
  },
] as const;

/**
 * Creates relational tables and unique indexes if they do not exist yet.
 */
export async function initSchema(database: AppDatabase): Promise<void> {
  for (const statement of SCHEMA_STATEMENTS) {
    await database.$client.execute(statement);
  }
}

/**
 * Idempotently seeds reviewer accounts and starter documents when empty.
 */
export async function seedDatabase(database: AppDatabase): Promise<void> {
  const now = Date.now();
  const sharedHash = hashPassword(SEEDED_PASSWORD);

  for (const account of SEEDED_USERS) {
    await database
      .insert(users)
      .values({
        id: account.id,
        name: account.name,
        email: account.email,
        passwordHash: sharedHash,
        createdAt: now,
      })
      .onConflictDoNothing({ target: users.email });
  }

  const [{ total }] = await database.select({ total: count() }).from(documents);
  if (total > 0) return;

  await database.insert(documents).values([
    {
      id: "doc_launch_brief",
      title: "Q3 Product Launch Brief",
      contentHtml:
        "<h1>Q3 Product Launch Brief</h1><p>Welcome to <strong>Ajaia Docs</strong>. This document is owned by Alice and shared with Bob.</p><ul><li>Finalize launch checklist</li><li>Review onboarding flow</li></ul>",
      ownerId: "user_alice",
      createdAt: now - 60_000,
      updatedAt: now - 60_000,
    },
    {
      id: "doc_eng_notes",
      title: "Engineering Onboarding Notes",
      contentHtml:
        "<h2>Engineering Onboarding</h2><p>Quick checklist for new team members:</p><ol><li>Clone the repository</li><li>Run local setup and tests</li></ol>",
      ownerId: "user_bob",
      createdAt: now - 30_000,
      updatedAt: now - 30_000,
    },
  ]);

  await database
    .insert(documentShares)
    .values({
      id: "share_alice_bob_launch",
      documentId: "doc_launch_brief",
      userId: "user_bob",
      createdAt: now - 30_000,
    })
    .onConflictDoNothing();
}

const globalForSeed = globalThis as unknown as {
  __ajaiaDbReadyPromise?: Promise<void>;
};

/**
 * Ensures schema and starter data exist before serving requests.
 * Memoized on globalThis for the shared app database to avoid cold-start races.
 */
export async function ensureDbReady(database?: AppDatabase): Promise<void> {
  if (database) {
    await initSchema(database);
    await seedDatabase(database);
    return;
  }

  if (!globalForSeed.__ajaiaDbReadyPromise) {
    globalForSeed.__ajaiaDbReadyPromise = (async () => {
      const appDb = getDb();
      await initSchema(appDb);
      await seedDatabase(appDb);
    })().catch((err) => {
      globalForSeed.__ajaiaDbReadyPromise = undefined;
      throw err;
    });
  }

  await globalForSeed.__ajaiaDbReadyPromise;
}
