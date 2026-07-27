import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/session";
import { getFullState } from "@/lib/sync/apply-changes";

export async function GET() {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const state = await getFullState();
  return NextResponse.json(state);
}
