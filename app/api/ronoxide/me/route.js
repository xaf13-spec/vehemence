import { getCurrentUser } from "../../../../lib/auth";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Authentication required" }, { status: 401, headers });
  }
  return NextResponse.json({
    id: user.id,
    username: user.username,
    displayName: user.username,
    createdAt: user.created_at
  }, { headers });
}
