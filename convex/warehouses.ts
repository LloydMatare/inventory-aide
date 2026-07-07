import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getOrgId, tryGetOrgId, requireRole } from "./permissions";
import { logAuditEntry } from "./auditLog";

export const list = query({
  args: {},
  handler: async (ctx) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return [];
    return await ctx.db
      .query("warehouses")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .take(100);
  },
});

export const getById = query({
  args: { id: v.id("warehouses") },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return null;
    const warehouse = await ctx.db.get(args.id);
    if (!warehouse || warehouse.orgId !== orgId) return null;
    return warehouse;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    location: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { orgId } = await requireRole(ctx, "org:member");
    const id = await ctx.db.insert("warehouses", { ...args, orgId });
    await logAuditEntry(ctx, { action: "create", entityType: "warehouses", entityId: id });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("warehouses"),
    name: v.optional(v.string()),
    location: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const warehouse = await ctx.db.get(id);
    if (!warehouse || warehouse.orgId !== await getOrgId(ctx)) {
      throw new Error("Not found");
    }
    await requireRole(ctx, "org:member");
    await ctx.db.patch(id, fields);
    await logAuditEntry(ctx, { action: "update", entityType: "warehouses", entityId: id, changes: fields as Record<string, unknown> });
  },
});

export const remove = mutation({
  args: { id: v.id("warehouses") },
  handler: async (ctx, args) => {
    const warehouse = await ctx.db.get(args.id);
    if (!warehouse || warehouse.orgId !== await getOrgId(ctx)) {
      throw new Error("Not found");
    }
    await requireRole(ctx, "org:admin");
    await ctx.db.delete(args.id);
    await logAuditEntry(ctx, { action: "delete", entityType: "warehouses", entityId: args.id });
  },
});
