"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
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
import { Package, Tags, Warehouse, AlertTriangle, Plus, Minus, Equal } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const items = useQuery(api.items.list, {});
  const categories = useQuery(api.categories.list);
  const warehouses = useQuery(api.warehouses.list);
  const recentMovements = useQuery(api.stockMovements.listRecent);

  const totalItems = items?.length ?? 0;
  const totalCategories = categories?.length ?? 0;
  const totalWarehouses = warehouses?.length ?? 0;
  const lowStockCount = items?.filter((i) => i.quantity <= i.minStock).length ?? 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your inventory
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Categories</CardTitle>
            <Tags className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCategories}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warehouses</CardTitle>
            <Warehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWarehouses}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${lowStockCount > 0 ? "text-destructive" : ""}`}>
              {lowStockCount}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Stock Movements</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentMovements?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center text-muted-foreground py-4">
                    No recent movements.
                  </TableCell>
                </TableRow>
              )}
              {recentMovements?.map((m) => (
                <TableRow key={m._id}>
                  <TableCell>
                    <span className="flex items-center gap-1 text-sm">
                      {m.type === "in" && <Plus className="h-3 w-3 text-green-600" />}
                      {m.type === "out" && <Minus className="h-3 w-3 text-red-600" />}
                      {m.type === "adjust" && <Equal className="h-3 w-3 text-amber-600" />}
                      {m.type.charAt(0).toUpperCase() + m.type.slice(1)}
                    </span>
                  </TableCell>
                  <TableCell>{m.quantity}</TableCell>
                  <TableCell>
                    <Link
                      href={`/items/${m.itemId}`}
                      className="hover:underline text-sm"
                    >
                      {m.itemId}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(m._creationTime).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {lowStockCount > 0 && (
        <Card className="border-destructive">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              Low Stock Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Min Stock</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items?.filter((i) => i.quantity <= i.minStock).map((item) => (
                  <TableRow key={item._id}>
                    <TableCell className="font-mono text-sm">{item.sku}</TableCell>
                    <TableCell>
                      <Link
                        href={`/items/${item._id}`}
                        className="hover:underline font-medium"
                      >
                        {item.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.quantity === 0 ? "destructive" : "outline"} className={item.quantity > 0 ? "border-amber-500 text-amber-600" : ""}>
                        {item.quantity}
                      </Badge>
                    </TableCell>
                    <TableCell>{item.minStock}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
