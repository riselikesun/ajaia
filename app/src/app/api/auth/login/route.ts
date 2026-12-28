import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { ensureDbReady } from "@/db/seed";
import { jsonError, parseJsonRequest } from "@/lib/api-helpers";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { getValidationErrorMessage, loginSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await parseJsonRequest(request);
  if (!body.ok) return body.response;

  const parsed = loginSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(getValidationErrorMessage(parsed.error), 400);
  }

  await ensureDbReady();
  const rows = await getDb()
    .select({
      id: users.id,
      name: users.name,
      email: users.email,
      passwordHash: users.passwordHash,
    })
    .from(users)
    .where(eq(users.email, parsed.data.email))
    .limit(1);

  const account = rows[0];
  if (!account || !verifyPassword(parsed.data.password, account.passwordHash)) {
    return jsonError("Invalid email or password", 401);
  }

  await createSession(account.id);

  return NextResponse.json({
    user: {
      id: account.id,
      name: account.name,
      email: account.email,
    },
  });
}
