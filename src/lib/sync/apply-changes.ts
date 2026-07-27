import "server-only";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { categories, stockItems } from "@/lib/db/schema";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

const categoryPayloadSchema = z.object({
  name: z.string().min(1).optional(),
  sortOrder: z.number().int().optional(),
});

const itemPayloadSchema = z.object({
  categoryId: z.string().uuid().optional(),
  name: z.string().min(1).optional(),
  unitLabel: z.string().optional(),
  quantity: z.number().int().optional(),
  minThreshold: z.number().int().optional(),
  checked: z.boolean().optional(),
});

export const syncChangeSchema = z.object({
  entityType: z.enum(["category", "item"]),
  entityId: z.string().uuid(),
  operation: z.enum(["create", "update", "delete"]),
  payload: z.record(z.string(), z.unknown()),
  createdAt: z.coerce.date(),
});

export const syncRequestSchema = z.object({
  changes: z.array(syncChangeSchema),
});

type SyncChange = z.infer<typeof syncChangeSchema>;

async function applyCategoryChange(tx: Tx, change: SyncChange) {
  if (change.operation === "delete") {
    await tx.delete(categories).where(eq(categories.id, change.entityId));
    return;
  }

  const payload = categoryPayloadSchema.parse(change.payload);

  if (change.operation === "create") {
    const values = {
      name: payload.name ?? "Sin nombre",
      sortOrder: payload.sortOrder ?? 0,
    };
    await tx
      .insert(categories)
      .values({ id: change.entityId, ...values })
      .onConflictDoUpdate({ target: categories.id, set: values });
  } else {
    await tx
      .update(categories)
      .set({ ...payload, updatedAt: new Date() })
      .where(eq(categories.id, change.entityId));
  }
}

async function applyItemChange(tx: Tx, change: SyncChange) {
  if (change.operation === "delete") {
    await tx.delete(stockItems).where(eq(stockItems.id, change.entityId));
    return;
  }

  const payload = itemPayloadSchema.parse(change.payload);

  if (change.operation === "create") {
    if (!payload.categoryId || !payload.name) {
      throw new Error("Crear un item requiere categoryId y name");
    }
    const values = {
      categoryId: payload.categoryId,
      name: payload.name,
      unitLabel: payload.unitLabel ?? "unidad",
      quantity: payload.quantity ?? 0,
      minThreshold: payload.minThreshold ?? 0,
      checked: payload.checked ?? false,
    };
    await tx
      .insert(stockItems)
      .values({ id: change.entityId, ...values })
      .onConflictDoUpdate({ target: stockItems.id, set: values });
  } else {
    await tx
      .update(stockItems)
      .set({ ...payload, updatedAt: new Date() })
      .where(eq(stockItems.id, change.entityId));
  }
}

export async function applyChanges(changes: SyncChange[]) {
  const sorted = [...changes].sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime()
  );

  await db.transaction(async (tx) => {
    for (const change of sorted) {
      if (change.entityType === "category") {
        await applyCategoryChange(tx, change);
      } else {
        await applyItemChange(tx, change);
      }
    }
  });
}

export async function getFullState() {
  const [allCategories, allItems] = await Promise.all([
    db.select().from(categories),
    db.select().from(stockItems),
  ]);
  return { categories: allCategories, items: allItems };
}
