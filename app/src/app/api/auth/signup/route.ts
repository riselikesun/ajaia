import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { users } from "@/db/schema";
import { ensureDbReady } from "@/db/seed";
import { jsonError, parseJsonRequest } from "@/lib/api-helpers";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/session";
import { getValidationErrorMessage, signupSchema } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await parseJsonRequest(request);
  if (!body.ok) return body.response;

  const parsed = signupSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(getValidationErrorMessage(parsed.error), 400);
  }

  await ensureDbReady();
  const db = getDb();

  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, parsed.data.email))
    .limit(1);

  if (existing.length > 0) {
    return jsonError("An account with this email already exists", 409);
  }

  const user = {
    id: randomUUID(),
    name: parsed.data.name,
    email: parsed.data.email,
  };

  await db.insert(users).values({
    ...user,
    passwordHash: hashPassword(parsed.data.password),
    createdAt: Date.now(),
  });

  await createSession(user.id);

  return NextResponse.json({ user }, { status: 201 });
}
