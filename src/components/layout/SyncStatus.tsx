"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { localDb } from "@/lib/db/local-client";

export function SyncStatus() {
  const pendingCount = useLiveQuery(() => localDb.pendingSync.count(), []);

  if (!pendingCount) {
    return null;
  }

  return (
    <p className="text-xs text-muted-foreground">
      Sincronizando {pendingCount}{" "}
      {pendingCount === 1 ? "cambio" : "cambios"}...
    </p>
  );
}
