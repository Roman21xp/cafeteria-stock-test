"use client";

import { useState, type ReactElement } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { localDb } from "@/lib/db/local-client";
import { queueChange } from "@/lib/sync/engine";
import type { Category } from "@/lib/db/schema";

interface AddCategoryDialogProps {
  category?: Category;
  trigger: ReactElement;
}

export function AddCategoryDialog({
  category,
  trigger,
}: AddCategoryDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(category?.name ?? "");

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    if (category) {
      await queueChange({
        entityType: "category",
        entityId: category.id,
        operation: "update",
        payload: { name: trimmed },
      });
    } else {
      const sortOrder = await localDb.categories.count();
      await queueChange({
        entityType: "category",
        entityId: crypto.randomUUID(),
        operation: "create",
        payload: { name: trimmed, sortOrder },
      });
      setName("");
    }
    setOpen(false);
  }

  async function handleDelete() {
    if (!category) return;
    await queueChange({
      entityType: "category",
      entityId: category.id,
      operation: "delete",
      payload: {},
    });
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);
        if (nextOpen) setName(category?.name ?? "");
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {category ? "Editar pestaña" : "Nueva pestaña"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nombre de la pestaña"
            autoFocus
            required
            className="h-11 rounded-xl border border-input bg-background px-3 text-base"
          />
          <DialogFooter>
            {category && (
              <Button type="button" variant="destructive" onClick={handleDelete}>
                Eliminar
              </Button>
            )}
            <Button type="submit">Guardar</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
