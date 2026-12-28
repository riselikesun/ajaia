import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { getDb, type AppDatabase } from "@/db";
import { users } from "@/db/schema";
import { ensureDbReady } from "@/db/seed";
import { decryptSession, SESSION_COOKIE_NAME } from "./session";

export interface UserDTO {
  id: string;
  name: string;
  email: string;
}

/**
 * Fetches a narrow, client-safe user DTO by ID (never exposing passwordHash).
 */
export async function findUserById(
  database: AppDatabase,
  userId: string
): Promise<UserDTO | null> {
  const rows = await database
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  return rows[0] ?? null;
}

/**
 * Verifies the stateless JWT cookie for the current request (memoized per render pass).
 */
export const verifySession = cache(
  async (): Promise<{ userId: string } | null> => {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    return decryptSession(token);
  }
);

/**
 * Resolves the authenticated user DTO from the session JWT and DB, or null if unauthenticated.
 */
export const getSessionUser = cache(async (): Promise<UserDTO | null> => {
  const session = await verifySession();
  if (!session) return null;

  await ensureDbReady();
  return findUserById(getDb(), session.userId);
});

/**
 * Enforces page-level authentication in Server Components, redirecting to /login if absent.
 */
export async function requirePageUser(): Promise<UserDTO> {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}
