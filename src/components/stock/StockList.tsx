"use client";

import { PlusIcon } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { localDb } from "@/lib/db/local-client";
import { StockItemCard } from "@/components/stock/StockItemCard";
import { AddItemDialog } from "@/components/stock/AddItemDialog";
import { Button } from "@/components/ui/button";

export function StockList({ categoryId }: { categoryId: string }) {
  const items = useLiveQuery(
    () => localDb.stockItems.where("categoryId").equals(categoryId).toArray(),
    [categoryId]
  );

  if (items === undefined) {
    return null;
  }

  return (
    <div className="flex flex-col gap-2">
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Sin items todavía.</p>
      ) : (
        items.map((item) => <StockItemCard key={item.id} item={item} />)
      )}
      <AddItemDialog
        categoryId={categoryId}
        trigger={
          <Button type="button" variant="outline">
            <PlusIcon /> Agregar item
          </Button>
        }
      />
    </div>
  );
}
