import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { createDocument, listUserDocuments } from "@/db/documents-repo";
import { ensureDbReady } from "@/db/seed";
import {
  jsonError,
  parseJsonRequest,
  requireApiUser,
} from "@/lib/api-helpers";
import { createDocSchema, getValidationErrorMessage } from "@/lib/validation";

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  await ensureDbReady();
  const docs = await listUserDocuments(getDb(), auth.user.id);
  return NextResponse.json(docs);
}

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const body = await parseJsonRequest(request);
  if (!body.ok) return body.response;

  const parsed = createDocSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(getValidationErrorMessage(parsed.error), 400);
  }

  await ensureDbReady();
  const document = await createDocument(getDb(), auth.user.id, {
    title: parsed.data.title,
  });

  return NextResponse.json({ document }, { status: 201 });
}
