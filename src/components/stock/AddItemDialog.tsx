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
import { queueChange } from "@/lib/sync/engine";
import type { StockItem } from "@/lib/db/schema";

interface AddItemDialogProps {
  categoryId: string;
  item?: StockItem;
  trigger: ReactElement;
}

export function AddItemDialog({
  categoryId,
  item,
  trigger,
}: AddItemDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(item?.name ?? "");
  const [unitLabel, setUnitLabel] = useState(item?.unitLabel ?? "unidad");
  const [quantity, setQuantity] = useState(item?.quantity ?? 0);
  const [minThreshold, setMinThreshold] = useState(item?.minThreshold ?? 0);

  function resetForm() {
    setName(item?.name ?? "");
    setUnitLabel(item?.unitLabel ?? "unidad");
    setQuantity(item?.quantity ?? 0);
    setMinThreshold(item?.minThreshold ?? 0);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedUnit = unitLabel.trim() || "unidad";
    if (!trimmedName) return;

    const payload = {
      name: trimmedName,
      unitLabel: trimmedUnit,
      quantity,
      minThreshold,
    };

    if (item) {
      await queueChange({
        entityType: "item",
        entityId: item.id,
        operation: "update",
        payload,
      });
    } else {
      await queueChange({
        entityType: "item",
        entityId: crypto.randomUUID(),
        operation: "create",
        payload: { categoryId, checked: false, ...payload },
      });
    }
    setOpen(false);
  }

  async function handleDelete() {
    if (!item) return;
    await queueChange({
      entityType: "item",
      entityId: item.id,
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
        if (nextOpen) resetForm();
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{item ? "Editar item" : "Nuevo item"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label htmlFor="item-name" className="text-sm font-medium">
              Nombre
            </label>
            <input
              id="item-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoFocus
              required
              className="h-11 rounded-xl border border-input bg-background px-3 text-base"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="item-unit" className="text-sm font-medium">
              Unidad
            </label>
            <input
              id="item-unit"
              value={unitLabel}
              onChange={(event) => setUnitLabel(event.target.value)}
              placeholder="pack, cajón, unidad..."
              className="h-11 rounded-xl border border-input bg-background px-3 text-base"
            />
          </div>
          <div className="flex gap-2">
            <div className="flex flex-1 flex-col gap-2">
              <label htmlFor="item-quantity" className="text-sm font-medium">
                Cantidad
              </label>
              <input
                id="item-quantity"
                type="number"
                min={0}
                value={quantity}
                onChange={(event) =>
                  setQuantity(Math.max(0, Number(event.target.value)))
                }
                className="h-11 rounded-xl border border-input bg-background px-3 text-base"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2">
              <label htmlFor="item-threshold" className="text-sm font-medium">
                Umbral bajo stock
              </label>
              <input
                id="item-threshold"
                type="number"
                min={0}
                value={minThreshold}
                onChange={(event) =>
                  setMinThreshold(Math.max(0, Number(event.target.value)))
                }
                className="h-11 rounded-xl border border-input bg-background px-3 text-base"
              />
            </div>
          </div>
          <DialogFooter>
            {item && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
              >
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
