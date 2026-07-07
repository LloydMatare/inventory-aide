"use client";

import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState } from "react";

export function StockAdjustDialog({
  itemId,
  currentQuantity,
}: {
  itemId: Id<"items">;
  currentQuantity: number;
}) {
  const stockAdjust = useMutation(api.stockMovements.stockAdjust);
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState(String(currentQuantity));
  const [note, setNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await stockAdjust({
      itemId,
      quantity: parseInt(quantity) || 0,
      note: note || undefined,
    });
    setOpen(false);
    setQuantity(String(currentQuantity));
    setNote("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        Adjust Stock
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Adjust Stock</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Current stock: <strong>{currentQuantity}</strong>
          </p>
          <div className="space-y-2">
            <Label htmlFor="qty">New quantity *</Label>
            <Input id="qty" type="number" min="0" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Reason *</Label>
            <Input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g., Inventory count correction" required />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="submit">Adjust</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
