"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useRole } from "@/hooks/use-role";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function AuditLogPage() {
  const { isAdmin } = useRole();
  const entries = useQuery(api.auditLog.list, {});

  if (!isAdmin) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/settings"
            className="inline-flex items-center justify-center rounded-lg hover:bg-muted h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
            <p className="text-muted-foreground">Admin access required</p>
          </div>
        </div>
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            You need admin permissions to view the audit log.
          </CardContent>
        </Card>
      </div>
    );
  }

  const actionColors: Record<string, string> = {
    create: "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300",
    update: "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300",
    delete: "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300",
    stock_in: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300",
    stock_out: "bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300",
    stock_adjust: "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link
          href="/settings"
          className="inline-flex items-center justify-center rounded-lg hover:bg-muted h-8 w-8"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
          <p className="text-muted-foreground">Track all changes across your inventory</p>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Action</TableHead>
              <TableHead>Entity</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {entries?.length === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-muted-foreground py-8">
                  No audit entries yet.
                </TableCell>
              </TableRow>
            )}
            {entries?.map((entry) => (
              <TableRow key={entry._id}>
                <TableCell>
                  <Badge className={actionColors[entry.action] ?? ""} variant="outline">
                    {entry.action.replace(/_/g, " ")}
                  </Badge>
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {entry.entityType}
                  <span className="font-mono ml-1 text-xs">{entry.entityId.slice(0, 8)}...</span>
                </TableCell>
                <TableCell className="text-sm">{entry.userName ?? entry.userId.slice(0, 8)}</TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(entry._creationTime).toLocaleString()}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
