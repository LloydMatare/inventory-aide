"use node";

import { v } from "convex/values";
import { action } from "./_generated/server";
import { internal } from "./_generated/api";
import { parse } from "csv-parse/sync";

export const importCsv = action({
  args: {
    csvText: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const orgId = (identity as Record<string, unknown>).org_id as string | undefined;
    if (!orgId) throw new Error("No organization selected");

    const records: Array<Record<string, string>> = parse(args.csvText, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true,
    }) as Array<Record<string, string>>;

    const items: Array<{
      sku: string;
      name: string;
      description?: string;
      quantity: number;
      minStock: number;
      unitPrice?: number;
    }> = [];
    const errors: string[] = [];

    const normalizeKey = (row: Record<string, string>): Record<string, string> => {
      const normalized: Record<string, string> = {};
      for (const key of Object.keys(row)) {
        normalized[key.toLowerCase()] = row[key];
      }
      return normalized;
    };

    for (let i = 0; i < records.length; i++) {
      const row = normalizeKey(records[i]);
      const sku = (row.sku ?? "").trim();
      const name = (row.name ?? "").trim();

      if (!sku || !name) {
        errors.push(`Row ${i + 1}: Missing required fields (sku, name)`);
        continue;
      }

      const quantity = parseInt(row.quantity) || 0;
      const minStock = parseInt(row.minstock ?? row.min_stock ?? "0") || 0;
      const unitPrice = row.unitprice ?? row.unit_price
        ? parseFloat(row.unitprice ?? row.unit_price ?? "")
        : undefined;

      if (unitPrice !== undefined && (isNaN(unitPrice) || unitPrice < 0)) {
        errors.push(`Row ${i + 1}: Invalid unitPrice "${row.unitprice ?? row.unit_price}"`);
        continue;
      }

      items.push({
        sku,
        name,
        description: (row.description ?? "").trim() || undefined,
        quantity,
        minStock,
        unitPrice,
      });
    }

    let successCount = 0;
    if (items.length > 0) {
      const ids = await ctx.runMutation(internal.importHelpers.bulkCreate, {
        items,
        orgId,
      });
      successCount = ids.length;
    }

    return { success: successCount, errors };
  },
});
