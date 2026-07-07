import { query } from "./_generated/server";
import { tryGetOrgId } from "./permissions";

export const stockValueByWarehouse = query({
  args: {},
  handler: async (ctx) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return [];
    const items = await ctx.db
      .query("items")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .take(100);
    const warehouses = await ctx.db
      .query("warehouses")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .take(100);

    const warehouseMap = new Map(warehouses.map((w) => [w._id, w.name]));

    const totals: Record<string, { name: string; totalValue: number; totalItems: number }> = {};
    for (const item of items) {
      if (!item.unitPrice) continue;
      const whId = item.warehouseId ?? "unassigned";
      const whName = whId === "unassigned" ? "Unassigned" : warehouseMap.get(whId) ?? "Unknown";
      if (!totals[whId]) {
        totals[whId] = { name: whName, totalValue: 0, totalItems: 0 };
      }
      totals[whId].totalValue += item.quantity * item.unitPrice;
      totals[whId].totalItems += item.quantity;
    }

    return Object.values(totals).sort((a, b) => b.totalValue - a.totalValue);
  },
});

export const movementSummary = query({
  args: {},
  handler: async (ctx) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return { in: 0, out: 0, adjust: 0, totalMovements: 0 };
    const movements = await ctx.db
      .query("stockMovements")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .take(1000);

    const summary = { in: 0, out: 0, adjust: 0, totalMovements: movements.length };

    for (const m of movements) {
      if (m.type === "in") summary.in += m.quantity;
      else if (m.type === "out") summary.out += m.quantity;
      else if (m.type === "adjust") summary.adjust += m.quantity;
    }

    return summary;
  },
});
