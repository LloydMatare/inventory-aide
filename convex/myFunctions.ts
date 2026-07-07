import { v } from "convex/values";
import { query, mutation, action } from "./_generated/server";
import { api } from "./_generated/api";
import { getOrgId, tryGetOrgId } from "./permissions";

export const listNumbers = query({
  args: {
    count: v.number(),
  },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    const items = orgId ? await ctx.db
      .query("items")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .take(args.count) : [];
    return {
      viewer: (await ctx.auth.getUserIdentity())?.name ?? null,
      items: items.map((item) => ({ name: item.name, sku: item.sku })),
    };
  },
});

export const addNumber = mutation({
  args: {
    value: v.number(),
  },
  handler: async (ctx, args) => {
    const orgId = await getOrgId(ctx);
    const id = await ctx.db.insert("items", {
      sku: `DEMO-${args.value}`,
      name: `Demo Item ${args.value}`,
      quantity: args.value,
      minStock: 0,
      orgId,
    });
    console.log("Added new demo item with id:", id);
  },
});

export const myAction = action({
  args: {
    first: v.number(),
    second: v.string(),
  },
  handler: async (ctx, args) => {
    const data = await ctx.runQuery(api.myFunctions.listNumbers, {
      count: 10,
    });
    console.log(data);
    await ctx.runMutation(api.myFunctions.addNumber, {
      value: args.first,
    });
  },
});
