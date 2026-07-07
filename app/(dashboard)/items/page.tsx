"use client";

import { Suspense, useState, useCallback, useMemo } from "react";
import { useQuery, usePaginatedQuery, useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { PermissionGuard } from "@/components/permission-guard";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ImportDialog } from "@/components/import-dialog";
import { Plus, Search, Download, Upload, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import type { Id } from "@/convex/_generated/dataModel";

const PAGE_SIZE = 25;

export default function ItemsPage() {
  return (
    <Suspense fallback={<ItemsSkeleton />}>
      <ItemsContent />
    </Suspense>
  );
}

function ItemsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const searchQuery = searchParams.get("q") ?? "";
  const categoryFilter = searchParams.get("category") ?? "";
  const warehouseFilter = searchParams.get("warehouse") ?? "";
  const stockFilter = searchParams.get("stock") ?? "";
  const [scanSku, setScanSku] = useState("");

  const setParam = useCallback(
    (key: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) params.set(key, value);
      else params.delete(key);
      router.replace(`/items?${params.toString()}`);
    },
    [searchParams, router],
  );

  const {
    results: items,
    status,
    loadMore,
  } = usePaginatedQuery(
    api.items.listPaginated,
    {
      searchQuery: searchQuery || undefined,
      categoryId: categoryFilter ? (categoryFilter as Id<"categories">) : undefined,
      warehouseId: warehouseFilter ? (warehouseFilter as Id<"warehouses">) : undefined,
    },
    { initialNumItems: PAGE_SIZE },
  );

  const scannedItem = useQuery(api.items.getBySku, scanSku ? { sku: scanSku } : "skip");

  const handleScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (scannedItem) {
      router.push(`/items/${scannedItem._id}`);
      setScanSku("");
    }
  };

  const categories = useQuery(api.categories.list);
  const warehouses = useQuery(api.warehouses.list);

  const filteredItems = useMemo(() => {
    if (!items) return undefined;
    if (!stockFilter) return items;
    return items.filter((item) => {
      if (stockFilter === "low" && item.quantity > item.minStock) return false;
      if (stockFilter === "out" && item.quantity !== 0) return false;
      if (stockFilter === "in" && item.quantity === 0) return false;
      return true;
    });
  }, [items, stockFilter]);

  const exportCsv = useAction(api.export.exportCsv);
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const url = await exportCsv();
      if (url) window.open(url, "_blank");
    } finally {
      setExporting(false);
    }
  };

  const canLoadNext = status === "CanLoadMore";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Items</h1>
          <p className="text-muted-foreground">Manage your inventory items</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center justify-center rounded-lg border hover:bg-muted h-8 gap-1.5 px-2.5 text-sm font-medium whitespace-nowrap disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <PermissionGuard minimumRole="org:member">
            <ImportDialog>
              <button className="inline-flex items-center justify-center rounded-lg border hover:bg-muted h-8 gap-1.5 px-2.5 text-sm font-medium whitespace-nowrap">
                <Upload className="h-4 w-4" />
                Import
              </button>
            </ImportDialog>
            <Link
              href="/items/new"
              className="inline-flex items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary/80 h-8 gap-1.5 px-2.5 text-sm font-medium whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              New Item
            </Link>
          </PermissionGuard>
        </div>
      </div>

      <form onSubmit={handleScan}>
        <Input
          placeholder="Scan barcode or enter SKU..."
          value={scanSku}
          onChange={(e) => setScanSku(e.target.value.toUpperCase())}
          className="font-mono"
        />
      </form>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search items by name..."
            className="pl-8"
            value={searchQuery}
            onChange={(e) => setParam("q", e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={(v) => setParam("category", v ?? "")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categories?.map((cat) => (
              <SelectItem key={cat._id} value={cat._id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={warehouseFilter} onValueChange={(v) => setParam("warehouse", v ?? "")}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Warehouse" />
          </SelectTrigger>
          <SelectContent>
            {warehouses?.map((wh) => (
              <SelectItem key={wh._id} value={wh._id}>
                {wh.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={stockFilter} onValueChange={(v) => setParam("stock", v ?? "")}>
          <SelectTrigger className="w-36">
            <SelectValue placeholder="Stock Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="in">In Stock</SelectItem>
            <SelectItem value="low">Low Stock</SelectItem>
            <SelectItem value="out">Out of Stock</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {status === "LoadingFirstPage" && (
              <>
                {Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-10 ml-auto" /></TableCell>
                  </TableRow>
                ))}
              </>
            )}
            {filteredItems?.length === 0 && status !== "LoadingFirstPage" && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground py-8">
                  {searchQuery ? "No items match your search." : "No items yet. Create your first item to get started."}
                </TableCell>
              </TableRow>
            )}
            {filteredItems?.map((item) => (
              <TableRow key={item._id}>
                <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                <TableCell>
                  <Link
                    href={`/items/${item._id}`}

                  >
                    {item.name}
                  </Link>
                </TableCell>
                <TableCell>{item.quantity}</TableCell>
                <TableCell>
                  <StockBadge quantity={item.quantity} minStock={item.minStock} />
                </TableCell>
                <TableCell className="text-right">
                  <Link
                    href={`/items/${item._id}`}
                    className="inline-flex items-center justify-center rounded-lg hover:bg-muted h-7 gap-1 px-2.5 text-sm font-medium whitespace-nowrap"
                  >
                    Edit
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {status !== "LoadingFirstPage" && (
        <div className="flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={!canLoadNext}
            onClick={() => loadMore(PAGE_SIZE)}
            className="gap-1"
          >
            <ChevronRight className="h-4 w-4" />
            Load More
          </Button>
          {status === "LoadingMore" && (
            <span className="text-sm text-muted-foreground">Loading...</span>
          )}
          {!canLoadNext && filteredItems && filteredItems.length > 0 && (
            <span className="text-sm text-muted-foreground">
              Showing all {filteredItems.length} items
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function ItemsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-48 mt-2" />
        </div>
        <Skeleton className="h-8 w-24" />
      </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>SKU</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                <TableCell><Skeleton className="h-4 w-10" /></TableCell>
                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                <TableCell><Skeleton className="h-4 w-10 ml-auto" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function StockBadge({ quantity, minStock }: { quantity: number; minStock: number }) {
  if (quantity === 0) return <Badge variant="destructive">Out of Stock</Badge>;
  if (quantity <= minStock) return <Badge variant="outline" className="border-amber-500 text-amber-600">Low Stock</Badge>;
  return <Badge variant="secondary" className="bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300">In Stock</Badge>;
}
