"use client";

import { MinusIcon, PencilIcon, PlusIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { queueChange } from "@/lib/sync/engine";
import { localDb } from "@/lib/db/local-client";
import { AddItemDialog } from "@/components/stock/AddItemDialog";
import type { StockItem } from "@/lib/db/schema";

export function StockItemCard({ item }: { item: StockItem }) {
  const isLowStock = item.quantity < item.minThreshold;

  async function updateQuantity(delta: number) {
    const current = await localDb.stockItems.get(item.id);
    const baseQuantity = current?.quantity ?? item.quantity;
    const quantity = Math.max(0, baseQuantity + delta);
    await queueChange({
      entityType: "item",
      entityId: item.id,
      operation: "update",
      payload: { quantity },
    });
  }

  function toggleChecked(checked: boolean) {
    void queueChange({
      entityType: "item",
      entityId: item.id,
      operation: "update",
      payload: { checked },
    });
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border p-3">
      <div className="flex items-center justify-between gap-2">
        <label className="flex min-h-11 flex-1 items-center gap-3">
          <Checkbox checked={item.checked} onCheckedChange={toggleChecked} />
          <span className="font-medium">{item.name}</span>
        </label>
        <div className="flex items-center gap-1">
          {isLowStock && <Badge variant="destructive">Bajo stock</Badge>}
          <AddItemDialog
            categoryId={item.categoryId}
            item={item}
            trigger={
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Editar ${item.name}`}
              >
                <PencilIcon />
              </Button>
            }
          />
        </div>
      </div>
      <div className="flex items-center justify-between pl-7">
        <span className="text-sm text-muted-foreground">
          {item.quantity} {item.unitLabel}
        </span>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => updateQuantity(-1)}
            aria-label={`Restar ${item.unitLabel}`}
          >
            <MinusIcon />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => updateQuantity(1)}
            aria-label={`Sumar ${item.unitLabel}`}
          >
            <PlusIcon />
          </Button>
        </div>
      </div>
    </div>
  );
}
