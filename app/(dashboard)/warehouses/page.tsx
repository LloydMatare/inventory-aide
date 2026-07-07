"use client";

import { useMutation, useQuery, useConvexAuth } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PermissionGuard } from "@/components/permission-guard";
import { useRole } from "@/hooks/use-role";
import { useAuth } from "@clerk/nextjs";
import type { Id } from "@/convex/_generated/dataModel";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { useState, useCallback } from "react";

export default function WarehousesPage() {
  const { hasOrg, isLoaded } = useRole();
  const { orgId } = useAuth();
  const { isAuthenticated: isConvexReady } = useConvexAuth();
  const warehouses = useQuery(api.warehouses.list);
  const createWarehouse = useMutation(api.warehouses.create);
  const updateWarehouse = useMutation(api.warehouses.update);
  const deleteWarehouse = useMutation(api.warehouses.remove);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState<string | null>(null);

  const requireOrg = useCallback(() => {
    if (!orgId) {
      setError("Select or create an organization using the switcher above before making changes.");
      return false;
    }
    if (!isConvexReady) {
      setError("Organization session is being activated, please wait a moment and try again.");
      return false;
    }
    return true;
  }, [orgId, isConvexReady]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!requireOrg()) return;
    try {
      if (editing) {
        await updateWarehouse({
          id: editing as Id<"warehouses">,
          name: name || undefined,
          location: location || undefined,
        });
      } else {
        await createWarehouse({ name, location: location || undefined });
      }
      setName("");
      setLocation("");
      setEditing(null);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    }
  };

  const handleEdit = (wh: { _id: Id<"warehouses">; name: string; location?: string }) => {
    setEditing(wh._id);
    setName(wh.name);
    setLocation(wh.location ?? "");
    setOpen(true);
  };

  const handleDelete = async (id: Id<"warehouses">) => {
    if (!confirm("Delete this warehouse?")) return;
    setError(null);
    if (!requireOrg()) return;
    try {
      await deleteWarehouse({ id });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Warehouses</h1>
          <p className="text-muted-foreground">Manage storage locations</p>
        </div>
        {isLoaded && !hasOrg ? (
          <p className="text-sm text-muted-foreground">Select or create an organization above to manage warehouses.</p>
        ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Warehouse
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Warehouse" : "New Warehouse"}</DialogTitle>
            </DialogHeader>
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={location} onChange={(e) => setLocation(e.target.value)} />
              </div>
              <div className="flex gap-2 justify-end">
                <Button type="submit">{editing ? "Save" : "Create"}</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        )}
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Location</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {warehouses?.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                  No warehouses yet.
                </TableCell>
              </TableRow>
            )}
            {warehouses?.map((wh) => (
              <TableRow key={wh._id}>
                <TableCell className="font-medium">{wh.name}</TableCell>
                <TableCell className="text-muted-foreground">{wh.location ?? "—"}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(wh)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <PermissionGuard minimumRole="org:admin">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(wh._id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </PermissionGuard>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
