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

export function StockInDialog({ itemId }: { itemId: Id<"items"> }) {
  const stockIn = useMutation(api.stockMovements.stockIn);
  const [open, setOpen] = useState(false);
  const [quantity, setQuantity] = useState("1");
  const [note, setNote] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await stockIn({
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
      <DialogTrigger render={<Button variant="outline" className="text-green-600 border-green-300 hover:bg-green-50" />}>
        Receive Stock
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Receive Stock</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="qty">Quantity to receive *</Label>
            <Input id="qty" type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">Note</Label>
            <Input id="note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g., Supplier delivery" />
          </div>
          <div className="flex gap-2 justify-end">
            <Button type="submit">Receive</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
