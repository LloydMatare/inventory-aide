import { v } from "convex/values";
import { internalMutation } from "./_generated/server";

export const bulkCreate = internalMutation({
  args: {
    items: v.array(v.object({
      sku: v.string(),
      name: v.string(),
      description: v.optional(v.string()),
      quantity: v.number(),
      minStock: v.number(),
      unitPrice: v.optional(v.number()),
    })),
    orgId: v.string(),
  },
  handler: async (ctx, args) => {
    const ids: string[] = [];
    for (const item of args.items) {
      const id = await ctx.db.insert("items", { ...item, orgId: args.orgId });
      ids.push(id);
    }
    return ids;
  },
});
