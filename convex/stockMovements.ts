import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { tryGetOrgId, requireRole } from "./permissions";
import { logAuditEntry } from "./auditLog";

export const listByItem = query({
  args: { itemId: v.id("items") },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return [];
    return await ctx.db
      .query("stockMovements")
      .withIndex("by_orgId_and_itemId", (q) =>
        q.eq("orgId", orgId).eq("itemId", args.itemId),
      )
      .order("desc")
      .take(50);
  },
});

export const listRecent = query({
  args: {},
  handler: async (ctx) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return [];
    return await ctx.db
      .query("stockMovements")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .take(10);
  },
});

export const stockIn = mutation({
  args: {
    itemId: v.id("items"),
    quantity: v.number(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { identity, orgId } = await requireRole(ctx, "org:member");

    const item = await ctx.db.get(args.itemId);
    if (!item || item.orgId !== orgId) throw new Error("Item not found");

    const previousQuantity = item.quantity;
    const newQuantity = previousQuantity + args.quantity;

    await ctx.db.patch(args.itemId, { quantity: newQuantity });

    await ctx.db.insert("stockMovements", {
      itemId: args.itemId,
      type: "in",
      quantity: args.quantity,
      previousQuantity,
      newQuantity,
      note: args.note,
      userId: identity.subject,
      orgId,
    });
    await logAuditEntry(ctx, { action: "stock_in", entityType: "stockMovements", entityId: args.itemId, changes: { quantity: args.quantity, note: args.note } });
  },
});

export const stockOut = mutation({
  args: {
    itemId: v.id("items"),
    quantity: v.number(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { identity, orgId } = await requireRole(ctx, "org:member");

    const item = await ctx.db.get(args.itemId);
    if (!item || item.orgId !== orgId) throw new Error("Item not found");

    if (item.quantity < args.quantity) {
      throw new Error("Insufficient stock");
    }

    const previousQuantity = item.quantity;
    const newQuantity = previousQuantity - args.quantity;

    await ctx.db.patch(args.itemId, { quantity: newQuantity });

    await ctx.db.insert("stockMovements", {
      itemId: args.itemId,
      type: "out",
      quantity: args.quantity,
      previousQuantity,
      newQuantity,
      note: args.note,
      userId: identity.subject,
      orgId,
    });
    await logAuditEntry(ctx, { action: "stock_out", entityType: "stockMovements", entityId: args.itemId, changes: { quantity: args.quantity, note: args.note } });
  },
});

export const stockAdjust = mutation({
  args: {
    itemId: v.id("items"),
    quantity: v.number(),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { identity, orgId } = await requireRole(ctx, "org:member");

    const item = await ctx.db.get(args.itemId);
    if (!item || item.orgId !== orgId) throw new Error("Item not found");

    const previousQuantity = item.quantity;
    const newQuantity = args.quantity;

    await ctx.db.patch(args.itemId, { quantity: newQuantity });

    await ctx.db.insert("stockMovements", {
      itemId: args.itemId,
      type: "adjust",
      quantity: Math.abs(newQuantity - previousQuantity),
      previousQuantity,
      newQuantity,
      note: args.note,
      userId: identity.subject,
      orgId,
    });
    await logAuditEntry(ctx, { action: "stock_adjust", entityType: "stockMovements", entityId: args.itemId, changes: { previousQuantity, newQuantity, note: args.note } });
  },
});
