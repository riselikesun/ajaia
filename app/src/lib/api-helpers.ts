import { NextResponse } from "next/server";
import { getSessionUser, type UserDTO } from "./dal";

export function jsonError(message: string, status: number): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Ensures an API caller has a valid session user DTO or returns a 401 response.
 */
export async function requireApiUser(): Promise<
  { ok: true; user: UserDTO } | { ok: false; response: NextResponse }
> {
  const user = await getSessionUser();
  if (!user) {
    return { ok: false, response: jsonError("Unauthorized", 401) };
  }
  return { ok: true, user };
}

/**
 * Safely parses a JSON request body or returns a 400 response.
 */
export async function parseJsonRequest(
  request: Request
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    const data: unknown = await request.json();
    return { ok: true, data };
  } catch {
    return { ok: false, response: jsonError("Invalid JSON payload", 400) };
  }
}

/**
 * Maps document repository access failure statuses to standard HTTP responses.
 */
export function mapAccessFailure(
  status: "not_found" | "forbidden"
): NextResponse {
  if (status === "not_found") {
    return jsonError("Document not found", 404);
  }
  return jsonError("You do not have access to this document", 403);
}
