"use client";

import { useState } from "react";
import { PencilIcon, PlusIcon } from "lucide-react";
import { useLiveQuery } from "dexie-react-hooks";
import { localDb } from "@/lib/db/local-client";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { StockList } from "@/components/stock/StockList";
import { AddCategoryDialog } from "@/components/stock/AddCategoryDialog";

export function CategoryTabs() {
  const categories = useLiveQuery(
    () => localDb.categories.orderBy("sortOrder").toArray(),
    []
  );
  const [activeId, setActiveId] = useState<string | undefined>(undefined);

  if (categories === undefined) {
    return <p className="text-sm text-muted-foreground">Cargando...</p>;
  }

  if (categories.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-6">
        <p className="text-sm text-muted-foreground">
          Todavía no hay categorías.
        </p>
        <AddCategoryDialog
          trigger={<Button>Crear la primera pestaña</Button>}
        />
      </div>
    );
  }

  const currentValue =
    activeId && categories.some((category) => category.id === activeId)
      ? activeId
      : categories[0].id;

  return (
    <Tabs
      value={currentValue}
      onValueChange={(value) => setActiveId(value as string)}
    >
      <div className="flex items-center gap-2">
        <TabsList className="flex-1">
          {categories.map((category) => (
            <TabsTrigger key={category.id} value={category.id}>
              {category.name}
            </TabsTrigger>
          ))}
        </TabsList>
        <AddCategoryDialog
          trigger={
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="shrink-0"
              aria-label="Nueva pestaña"
            >
              <PlusIcon />
            </Button>
          }
        />
      </div>
      {categories.map((category) => (
        <TabsContent
          key={category.id}
          value={category.id}
          className="flex flex-col gap-2 pt-2"
        >
          <div className="flex justify-end">
            <AddCategoryDialog
              category={category}
              trigger={
                <Button type="button" variant="ghost">
                  <PencilIcon /> Editar pestaña
                </Button>
              }
            />
          </div>
          <StockList categoryId={category.id} />
        </TabsContent>
      ))}
    </Tabs>
  );
}
