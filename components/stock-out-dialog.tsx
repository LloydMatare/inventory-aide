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

export function StockOutDialog({
  itemId,
  currentQuantity,
}: {
  itemId: Id<"items">;
  currentQuantity: number;
}) {
  const stockOut = useMutation(api.stockMovements.stockOut);
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await stockOut({
      itemId,
      quantity: parseInt(quantity) || 1,
      note: note || undefined,
    });
    setOpen(false);
    setQuantity("1");
    setNote("");
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" className="text-amber-600 border-amber-300 hover:bg-amber-50" />}>
        Dispatch Stock
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Dispatch Stock</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Current stock: <strong>{currentQuantity}</strong>
          </p>
          <div className="space-y-2">
            <Label htmlFor="qty">Quantity to dispatch *</Label>
            <Input
              id="qty"
              type="number"
              min="1"
              max={currentQuantity}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g., Customer order" />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="submit">Dispatch</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
