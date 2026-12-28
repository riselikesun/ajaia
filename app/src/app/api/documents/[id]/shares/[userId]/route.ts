import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { removeShare } from "@/db/documents-repo";
import { ensureDbReady } from "@/db/seed";
import { mapAccessFailure, requireApiUser } from "@/lib/api-helpers";

type RouteParams = { params: Promise<{ id: string; userId: string }> };

export async function DELETE(_request: Request, { params }: RouteParams) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  const { id, userId } = await params;
  await ensureDbReady();
  const status = await removeShare(getDb(), id, auth.user.id, userId);

  if (status !== "ok") {
    return mapAccessFailure(status);
  }

  return NextResponse.json({ ok: true });
}
