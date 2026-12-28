import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { addShareByEmail } from "@/db/documents-repo";
import { ensureDbReady } from "@/db/seed";
import {
  jsonError,
  mapAccessFailure,
  parseJsonRequest,
  requireApiUser,
} from "@/lib/api-helpers";
import { getValidationErrorMessage, shareDocSchema } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: RouteParams) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const body = await parseJsonRequest(request);
  if (!body.ok) return body.response;

  const parsed = shareDocSchema.safeParse(body.data);
  if (!parsed.success) {
    return jsonError(getValidationErrorMessage(parsed.error), 400);
  }

  const { id } = await params;
  await ensureDbReady();
  const result = await addShareByEmail(
    getDb(),
    id,
    auth.user.id,
    parsed.data.email
  );

  if (result.status === "not_found" || result.status === "forbidden") {
    return mapAccessFailure(result.status);
  }
  if (result.status === "target_not_found") {
    return jsonError("No user found with that email address", 404);
  }
  if (result.status === "cannot_share_with_self") {
    return jsonError("You already own this document", 400);
  }

  return NextResponse.json({ user: result.user }, { status: 201 });
}
