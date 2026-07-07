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
      .query("categories")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .take(100);
  },
});

export const getById = query({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return null;
    const category = await ctx.db.get(args.id);
    if (!category || category.orgId !== orgId) return null;
    return category;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    description: v.optional(v.string()),
    parentId: v.optional(v.id("categories")),
  },
  handler: async (ctx, args) => {
    const { orgId } = await requireRole(ctx, "org:member");
    const id = await ctx.db.insert("categories", { ...args, orgId });
    await logAuditEntry(ctx, { action: "create", entityType: "categories", entityId: id });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("categories"),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    parentId: v.optional(v.id("categories")),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const category = await ctx.db.get(id);
    if (!category || category.orgId !== await getOrgId(ctx)) {
      throw new Error("Not found");
    }
    await requireRole(ctx, "org:member");
    await ctx.db.patch(id, fields);
    await logAuditEntry(ctx, { action: "update", entityType: "categories", entityId: id, changes: fields as Record<string, unknown> });
  },
});

export const remove = mutation({
  args: { id: v.id("categories") },
  handler: async (ctx, args) => {
    const category = await ctx.db.get(args.id);
    if (!category || category.orgId !== await getOrgId(ctx)) {
      throw new Error("Not found");
    }
    await requireRole(ctx, "org:admin");
    await ctx.db.delete(args.id);
    await logAuditEntry(ctx, { action: "delete", entityType: "categories", entityId: args.id });
  },
});
