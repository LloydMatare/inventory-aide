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

export default function CategoriesPage() {
  const { hasOrg, isLoaded } = useRole();
  const { orgId } = useAuth();
  const { isAuthenticated: isConvexReady } = useConvexAuth();
  const whoami = useQuery(api.debug.whoami);
  const categories = useQuery(api.categories.list);
  const createCategory = useMutation(api.categories.create);
  const updateCategory = useMutation(api.categories.update);
  const deleteCategory = useMutation(api.categories.remove);

  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [error, setError] = useState<string | null>(null);

  const requireOrg = useCallback(() => {
    if (!orgId) {
      setError("Select or create an organization using the switcher above before making changes.");
      return false;
    }
    if (!isConvexReady) {
      setError(`Organization session is being activated. whoami: ${JSON.stringify(whoami)}`);
      return false;
    }
    return true;
  }, [orgId, isConvexReady, whoami]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!requireOrg()) return;
    try {
      if (editing) {
        await updateCategory({
          id: editing as Id<"categories">,
          name: name || undefined,
          description: description || undefined,
        });
      } else {
        await createCategory({ name, description: description || undefined });
      }
      setName("");
      setDescription("");
      setEditing(null);
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Operation failed");
    }
  };

  const handleEdit = (cat: { _id: Id<"categories">; name: string; description?: string }) => {
    setEditing(cat._id);
    setName(cat.name);
    setDescription(cat.description ?? "");
    setOpen(true);
  };

  const handleDelete = async (id: Id<"categories">) => {
    if (!confirm("Delete this category?")) return;
    setError(null);
    if (!requireOrg()) return;
    try {
      await deleteCategory({ id });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
    
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Categories</h1>
          <p className="text-muted-foreground">Organize items by category</p>
        </div>
        {isLoaded && !hasOrg ? (
          <p className="text-sm text-muted-foreground">Select or create an organization above to manage categories.</p>
        ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <Button onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-2" />
            New Category
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Edit Category" : "New Category"}</DialogTitle>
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
                <Label htmlFor="description">Description</Label>
                <Input id="description" value={description} onChange={(e) => setDescription(e.target.value)} />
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
              <TableHead>Description</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories?.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                  No categories yet.
                </TableCell>
              </TableRow>
            )}
            {categories?.map((cat) => (
              <TableRow key={cat._id}>
                <TableCell className="font-medium">{cat.name}</TableCell>
                <TableCell className="text-muted-foreground">{cat.description ?? "—"}</TableCell>
                <TableCell className="text-right">
                  <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <PermissionGuard minimumRole="org:admin">
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(cat._id)}>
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
