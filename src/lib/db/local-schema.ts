import Dexie, { type EntityTable } from "dexie";
import type { Category, StockItem } from "@/lib/db/schema";

export type SyncEntityType = "category" | "item";
export type SyncOperation = "create" | "update" | "delete";

export interface PendingSyncEntry {
  id?: number;
  entityType: SyncEntityType;
  entityId: string;
  operation: SyncOperation;
  payload: Partial<Category> | Partial<StockItem>;
  createdAt: Date;
  synced: boolean;
}

export class LocalDatabase extends Dexie {
  categories!: EntityTable<Category, "id">;
  stockItems!: EntityTable<StockItem, "id">;
  pendingSync!: EntityTable<PendingSyncEntry, "id">;

  constructor() {
    super("cafeteria-stock");
    this.version(1).stores({
      categories: "id, sortOrder",
      stockItems: "id, categoryId",
      pendingSync: "++id, entityType, entityId, createdAt",
    });
  }
}
