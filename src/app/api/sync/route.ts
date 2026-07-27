import { NextResponse } from "next/server";
import { requireSession } from "@/lib/auth/session";
import {
  applyChanges,
  getFullState,
  syncRequestSchema,
} from "@/lib/sync/apply-changes";

export async function POST(request: Request) {
  const session = await requireSession();
  if (!session) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = syncRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten() },
      { status: 400 }
    );
  }

  await applyChanges(parsed.data.changes);
  const state = await getFullState();
  return NextResponse.json(state);
}
