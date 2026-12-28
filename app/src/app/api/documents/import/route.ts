import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { createDocument } from "@/db/documents-repo";
import { ensureDbReady } from "@/db/seed";
import { jsonError, requireApiUser } from "@/lib/api-helpers";
import { MAX_IMPORT_BYTES, parseUploadedDocument } from "@/lib/importer";

export async function POST(request: Request) {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Invalid multipart upload payload", 400);
  }

  const uploaded = formData.get("file");
  if (!(uploaded instanceof File)) {
    return jsonError("Please select a .txt or .md file to upload.", 400);
  }

  if (uploaded.size > MAX_IMPORT_BYTES) {
    return jsonError("File size exceeds the 1 MB maximum limit.", 400);
  }

  const rawText = await uploaded.text();
  const parsed = parseUploadedDocument(uploaded.name, uploaded.size, rawText);
  if (!parsed.ok) {
    return jsonError(parsed.error, 400);
  }

  await ensureDbReady();
  const document = await createDocument(getDb(), auth.user.id, parsed.data);

  return NextResponse.json({ document }, { status: 201 });
}
