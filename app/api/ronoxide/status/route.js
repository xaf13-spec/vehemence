import { NextResponse } from "next/server";
export async function GET() {
  return NextResponse.json({ service: "ronoxide", version: 1, capabilities: { profiles: true, gameCatalog: true, gameplay: false, inventory: false, friends: false } });
}
