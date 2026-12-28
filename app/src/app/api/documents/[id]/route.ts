import { NextResponse } from "next/server";
import { getDb } from "@/db";
import {
  deleteDocumentForUser,
  getDocumentForUser,
  updateDocumentForUser,
} from "@/db/documents-repo";
import { ensureDbReady } from "@/db/seed";
import {
  jsonError,
  mapAccessFailure,
  parseJsonRequest,
  requireApiUser,
} from "@/lib/api-helpers";
import { getValidationErrorMessage, updateDocSchema } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  await ensureDbReady();
  const result = await getDocumentForUser(getDb(), id, auth.user.id);

  if (result.status !== "ok") {
    return mapAccessFailure(result.status);
  }

  return NextResponse.json({ document: result.data });
}

export async function PATCH(request: Request, { params }: RouteParams) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const body = await parseJsonRequest(request);
  if (!body.ok) return body.response;

  const parsed = updateDocSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(getValidationErrorMessage(parsed.error), 400);
  }

  const { id } = await params;
  await ensureDbReady();
  const result = await updateDocumentForUser(
    getDb(),
    id,
    auth.user.id,
    parsed.data
  );

  if (result.status !== "ok") {
    return mapAccessFailure(result.status);
  }

  return NextResponse.json({ document: result.data });
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const { id } = await params;
  await ensureDbReady();
  const status = await deleteDocumentForUser(getDb(), id, auth.user.id);

  if (status !== "ok") {
    return mapAccessFailure(status);
  }

  return NextResponse.json({ ok: true });
}
