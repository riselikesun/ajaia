import { NextResponse } from "next/server";
import { requireApiUser } from "@/lib/api-helpers";

export async function GET() {
  const auth = await requireApiUser();
  if (!auth.ok) return auth.response;
  return NextResponse.json({ user: auth.user });
}
