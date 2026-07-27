"use client";

import { useEffect } from "react";
import { initSyncEngine } from "@/lib/sync/engine";

export function SyncEngineInit() {
  useEffect(() => initSyncEngine(), []);

  return null;
}
