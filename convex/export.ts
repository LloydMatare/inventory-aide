import { action } from "./_generated/server";
import { api } from "./_generated/api";

export const exportCsv = action({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const orgId = (identity as Record<string, unknown>).org_id as string | undefined;
    if (!orgId) throw new Error("No organization selected");

    const items = await ctx.runQuery(api.items.list, {});

    const headers = ["sku", "name", "description", "quantity", "minStock", "unitPrice"];
    type ItemRow = { sku: string; name: string; description?: string; quantity: number; minStock: number; unitPrice?: number };
    const rows = (items as ItemRow[]).map((item) => [
      item.sku,
      `"${item.name.replace(/"/g, '""')}"`,
      item.description ? `"${item.description.replace(/"/g, '""')}"` : "",
      item.quantity,
      item.minStock,
      item.unitPrice ?? "",
    ]);

    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const storageId = await ctx.storage.store(new Blob([csv], { type: "text/csv" }));

    return await ctx.storage.getUrl(storageId);
  },
});
