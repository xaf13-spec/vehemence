import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ data: [], nextPageCursor: null, previousPageCursor: null });
}
