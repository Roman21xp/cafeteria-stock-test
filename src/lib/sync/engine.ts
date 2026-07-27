"use client";

import { localDb } from "@/lib/db/local-client";
import type {
  PendingSyncEntry,
  SyncEntityType,
  SyncOperation,
} from "@/lib/db/local-schema";

const FLUSH_INTERVAL_MS = 30_000;

async function replaceLocalMirror(categories: unknown[], items: unknown[]) {
  await localDb.transaction(
    "rw",
    localDb.categories,
    localDb.stockItems,
    async () => {
      await localDb.categories.clear();
      await localDb.stockItems.clear();
      await localDb.categories.bulkAdd(
        categories as Parameters<typeof localDb.categories.bulkAdd>[0]
      );
      await localDb.stockItems.bulkAdd(
        items as Parameters<typeof localDb.stockItems.bulkAdd>[0]
      );
    }
  );
}

async function pullRemoteState() {
  try {
    const res = await fetch("/api/categories");
    if (!res.ok) return;
    const { categories, items } = await res.json();
    await replaceLocalMirror(categories, items);
  } catch {
    // sin conexión o error de red — se reintenta en el próximo ciclo
  }
}

async function flushPendingSync() {
  try {
    const pending = await localDb.pendingSync.orderBy("createdAt").toArray();
    if (pending.length === 0) return;

    const changes = pending.map(
      ({ entityType, entityId, operation, payload, createdAt }) => ({
        entityType,
        entityId,
        operation,
        payload,
        createdAt,
      })
    );

    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ changes }),
    });
    if (!res.ok) return;

    const { categories, items } = await res.json();
    const syncedIds = pending.map((entry) => entry.id!);

    await localDb.transaction(
      "rw",
      localDb.categories,
      localDb.stockItems,
      localDb.pendingSync,
      async () => {
        await replaceLocalMirror(categories, items);
        await localDb.pendingSync.bulkDelete(syncedIds);
      }
    );
  } catch {
    // sin conexión o error de red — se reintenta en el próximo ciclo
  }
}

export function initSyncEngine(): () => void {
  if (typeof window === "undefined") return () => {};

  if (navigator.onLine) {
    void pullRemoteState();
    void flushPendingSync();
  }

  const handleOnline = () => {
    void flushPendingSync();
  };
  window.addEventListener("online", handleOnline);

  const intervalId = setInterval(() => {
    if (navigator.onLine) void flushPendingSync();
  }, FLUSH_INTERVAL_MS);

  return () => {
    window.removeEventListener("online", handleOnline);
    clearInterval(intervalId);
  };
}

export async function queueChange(change: {
  entityType: SyncEntityType;
  entityId: string;
  operation: SyncOperation;
  payload: PendingSyncEntry["payload"];
}) {
  const { entityType, entityId, operation, payload } = change;
  const table = entityType === "category" ? localDb.categories : localDb.stockItems;

  if (operation === "create") {
    await table.add({ id: entityId, ...payload } as never);
  } else if (operation === "update") {
    await table.update(entityId, { ...payload, updatedAt: new Date() });
  } else {
    await table.delete(entityId);
  }

  await localDb.pendingSync.add({
    entityType,
    entityId,
    operation,
    payload,
    createdAt: new Date(),
    synced: false,
  });

  if (navigator.onLine) {
    void flushPendingSync();
  }
}

export async function resetRound() {
  const checkedItems = (await localDb.stockItems.toArray()).filter(
    (item) => item.checked
  );
  if (checkedItems.length === 0) return;

  const now = new Date();

  await localDb.transaction(
    "rw",
    localDb.stockItems,
    localDb.pendingSync,
    async () => {
      for (const item of checkedItems) {
        await localDb.stockItems.update(item.id, {
          checked: false,
          updatedAt: now,
        });
        await localDb.pendingSync.add({
          entityType: "item",
          entityId: item.id,
          operation: "update",
          payload: { checked: false },
          createdAt: now,
          synced: false,
        });
      }
    }
  );

  if (navigator.onLine) {
    await flushPendingSync();
  }
}
