"use client";

import { useMutation, useQuery, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PermissionGuard } from "@/components/permission-guard";
import { useRole } from "@/hooks/use-role";
import { Barcode } from "@/components/barcode";
import { ArrowLeft, Trash2, Plus, Minus, Equal, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { StockInDialog } from "@/components/stock-in-dialog";
import { StockOutDialog } from "@/components/stock-out-dialog";
import { StockAdjustDialog } from "@/components/stock-adjust-dialog";

export default function EditItemPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { orgId } = useAuth();
  const { isAuthenticated: isConvexReady } = useConvexAuth();
  const itemId = id as Id<"items">;
  const item = useQuery(api.items.getById, { id: itemId });
  const categories = useQuery(api.categories.list);
  const warehouses = useQuery(api.warehouses.list);
  const movements = useQuery(api.stockMovements.listByItem, { itemId });
  const deleteItem = useMutation(api.items.remove);

  const [deleteError, setDeleteError] = useState<string | null>(null);

  const requireOrg = () => {
    if (!orgId) {
      setDeleteError("Select or create an organization in the sidebar above.");
      return false;
    }
    if (!isConvexReady) {
      setDeleteError("Organization session is being activated, please wait a moment and try again.");
      return false;
    }
    return true;
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this item?")) return;
    if (!requireOrg()) return;
    setDeleteError(null);
    try {
      await deleteItem({ id: itemId });
      router.push("/items");
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  if (!item) {
    return <div className="text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link
            href="/items"
            className="inline-flex items-center justify-center rounded-lg hover:bg-muted h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{item.name}</h1>
            <p className="text-muted-foreground font-mono text-sm">{item.sku}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {deleteError && (
            <div className="flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              {deleteError}
            </div>
          )}
          <Badge variant={item.quantity <= item.minStock ? "destructive" : "secondary"}>
            {item.quantity} in stock
          </Badge>
          <PermissionGuard minimumRole="org:admin">
            <button
              onClick={handleDelete}
              className="inline-flex items-center justify-center rounded-lg hover:bg-destructive/10 h-8 w-8 text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </PermissionGuard>
        </div>
      </div>

      <PermissionGuard minimumRole="org:member">
        <div className="flex gap-2">
          <StockInDialog itemId={itemId} />
          <StockOutDialog itemId={itemId} currentQuantity={item.quantity} />
          <StockAdjustDialog itemId={itemId} currentQuantity={item.quantity} />
        </div>
      </PermissionGuard>

      <div className="flex justify-center">
        <Barcode value={item.sku} label={item.name} />
      </div>

      <ItemForm
        key={itemId}
        item={item}
        categories={categories ?? []}
        warehouses={warehouses ?? []}
      />

      <Card>
        <CardHeader>
          <CardTitle>Stock Movement History</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Previous</TableHead>
                <TableHead>New</TableHead>
                <TableHead>Note</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {movements?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-4">
                    No movements recorded yet.
                  </TableCell>
                </TableRow>
              )}
              {movements?.map((m) => (
                <TableRow key={m._id}>
                  <TableCell>
                    <span className="flex items-center gap-1">
                      {m.type === "in" && <Plus className="h-3 w-3 text-green-600" />}
                      {m.type === "out" && <Minus className="h-3 w-3 text-red-600" />}
                      {m.type === "adjust" && <Equal className="h-3 w-3 text-amber-600" />}
                      {m.type.charAt(0).toUpperCase() + m.type.slice(1)}
                    </span>
                  </TableCell>
                  <TableCell>{m.quantity}</TableCell>
                  <TableCell>{m.previousQuantity}</TableCell>
                  <TableCell>{m.newQuantity}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">{m.note ?? "—"}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(m._creationTime).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

function ItemForm({
  item,
  categories,
  warehouses,
}: {
  item: NonNullable<ReturnType<typeof useQuery<typeof api.items.getById>>>;
  categories: NonNullable<ReturnType<typeof useQuery<typeof api.categories.list>>>;
  warehouses: NonNullable<ReturnType<typeof useQuery<typeof api.warehouses.list>>>;
}) {
  const router = useRouter();
  const updateItem = useMutation(api.items.update);
  const { isAdmin } = useRole();
  const { orgId } = useAuth();
  const { isAuthenticated: isConvexReady } = useConvexAuth();

  const [sku, setSku] = useState(item.sku);
  const [name, setName] = useState(item.name);
  const [description, setDescription] = useState(item.description ?? "");
  const [quantity, setQuantity] = useState(String(item.quantity));
  const [minStock, setMinStock] = useState(String(item.minStock));
  const [unitPrice, setUnitPrice] = useState(item.unitPrice ? String(item.unitPrice) : "");
  const [categoryId, setCategoryId] = useState(item.categoryId ?? "");
  const [warehouseId, setWarehouseId] = useState(item.warehouseId ?? "");

  const [submitError, setSubmitError] = useState<string | null>(null);

  const requireOrg = () => {
    if (!orgId) {
      setSubmitError("Select or create an organization in the sidebar above.");
      return false;
    }
    if (!isConvexReady) {
      setSubmitError("Organization session is being activated, please wait a moment and try again.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!requireOrg()) return;
    try {
      await updateItem({
        id: item._id,
        sku: sku || undefined,
        name: name || undefined,
        description: description || undefined,
        quantity: parseInt(quantity) || 0,
        minStock: parseInt(minStock) || 0,
        unitPrice: unitPrice ? parseFloat(unitPrice) : undefined,
        categoryId: categoryId ? (categoryId as Id<"categories">) : undefined,
        warehouseId: warehouseId ? (warehouseId as Id<"warehouses">) : undefined,
      });
      router.push("/items");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Save failed");
    }
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Edit Item</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="sku">SKU</Label>
              <Input id="sku" value={sku} onChange={(e) => setSku(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity</Label>
              <Input id="quantity" type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minStock">Min Stock</Label>
              <Input id="minStock" type="number" value={minStock} onChange={(e) => setMinStock(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="unitPrice">Unit Price</Label>
              <Input id="unitPrice" type="number" step="0.01" value={unitPrice} onChange={(e) => setUnitPrice(e.target.value)} disabled={!isAdmin} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={categoryId} onValueChange={(v) => v && setCategoryId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {categories?.map((cat) => (
                    <SelectItem key={cat._id} value={cat._id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Warehouse</Label>
              <Select value={warehouseId} onValueChange={(v) => v && setWarehouseId(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select warehouse" />
                </SelectTrigger>
                <SelectContent>
                  {warehouses?.map((wh) => (
                    <SelectItem key={wh._id} value={wh._id}>
                      {wh.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {submitError && (
            <div className="flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="h-4 w-4" />
              {submitError}
            </div>
          )}
          <div className="flex gap-2 pt-4">
            <button
              type="submit"
              className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 h-8 gap-1.5 px-2.5 text-sm font-medium whitespace-nowrap"
            >
              Save Changes
            </button>
            <Link
              href="/items"
              className="inline-flex items-center justify-center rounded-lg border-border bg-background hover:bg-muted hover:text-foreground h-8 gap-1.5 px-2.5 text-sm font-medium whitespace-nowrap"
            >
              Cancel
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
