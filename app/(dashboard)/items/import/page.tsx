"use client";

import { useAction } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PermissionGuard } from "@/components/permission-guard";
import { ArrowLeft, Upload, CheckCircle, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

type ImportResult = { success: number; errors: string[] } | null;

export default function ImportPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<ImportResult>(null);
  const importCsv = useAction(api.import.importCsv);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setResult(null);

    try {
      const text = await file.text();
      const res = await importCsv({ csvText: text });
      setResult(res);
    } catch (err) {
      setResult({ success: 0, errors: [err instanceof Error ? err.message : "Import failed"] });
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <PermissionGuard minimumRole="org:member" fallback={
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link href="/items" className="inline-flex items-center justify-center rounded-lg hover:bg-muted h-8 w-8">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="text-3xl font-bold tracking-tight">Import Items</h1>
        </div>
        <Card><CardContent className="py-8 text-center text-muted-foreground">You don&apos;t have permission to import items.</CardContent></Card>
      </div>
    }>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Link
            href="/items"
            className="inline-flex items-center justify-center rounded-lg hover:bg-muted h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Import Items</h1>
            <p className="text-muted-foreground">Bulk import items from a CSV file</p>
          </div>
        </div>

        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>Upload CSV</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Your CSV must have a header row with these columns: <code className="bg-muted px-1 rounded">sku</code>, <code className="bg-muted px-1 rounded">name</code>, <code className="bg-muted px-1 rounded">quantity</code>, <code className="bg-muted px-1 rounded">minStock</code>, <code className="bg-muted px-1 rounded">description</code>, <code className="bg-muted px-1 rounded">unitPrice</code>.
              Only <code className="bg-muted px-1 rounded">sku</code> and <code className="bg-muted px-1 rounded">name</code> are required.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFile}
              className="block w-full text-sm text-muted-foreground file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary file:text-primary-foreground hover:file:bg-primary/80"
            />

            {uploading && (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Upload className="h-4 w-4 animate-pulse" />
                Processing...
              </div>
            )}

            {result && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                  <span>{result.success} items imported successfully</span>
                </div>
                {result.errors.length > 0 && (
                  <div className="space-y-1 max-h-40 overflow-y-auto">
                    {result.errors.map((err, i) => (
                      <div key={i} className="flex items-start gap-2 text-sm text-destructive">
                        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>{err}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PermissionGuard>
  );
}
