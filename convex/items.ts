import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getOrgId, tryGetOrgId, requireRole } from "./permissions";
import { logAuditEntry } from "./auditLog";
import { paginationOptsValidator } from "convex/server";

export const list = query({
  args: {
    categoryId: v.optional(v.id("categories")),
    warehouseId: v.optional(v.id("warehouses")),
    searchQuery: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return [];

    if (args.searchQuery) {
      return await ctx.db
        .query("items")
        .withSearchIndex("search_name", (q) =>
          q.search("name", args.searchQuery!).eq("orgId", orgId),
        )
        .take(20);
    }

    if (args.categoryId) {
      return await ctx.db
        .query("items")
        .withIndex("by_orgId_and_categoryId", (q) =>
          q.eq("orgId", orgId).eq("categoryId", args.categoryId!),
        )
        .order("desc")
        .take(100);
    }

    if (args.warehouseId) {
      return await ctx.db
        .query("items")
        .withIndex("by_orgId_and_warehouseId", (q) =>
          q.eq("orgId", orgId).eq("warehouseId", args.warehouseId!),
        )
        .order("desc")
        .take(100);
    }

    return await ctx.db
      .query("items")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .take(100);
  },
});

export const listPaginated = query({
  args: {
    paginationOpts: paginationOptsValidator,
    categoryId: v.optional(v.id("categories")),
    warehouseId: v.optional(v.id("warehouses")),
    searchQuery: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return { page: [], isDone: true, continueCursor: "" };

    const { paginationOpts, ...filters } = args;

    if (filters.searchQuery) {
      return await ctx.db
        .query("items")
        .withSearchIndex("search_name", (q) =>
          q.search("name", filters.searchQuery!).eq("orgId", orgId),
        )
        .paginate(paginationOpts);
    }

    if (filters.categoryId) {
      return await ctx.db
        .query("items")
        .withIndex("by_orgId_and_categoryId", (q) =>
          q.eq("orgId", orgId).eq("categoryId", filters.categoryId!),
        )
        .order("desc")
        .paginate(paginationOpts);
    }

    if (filters.warehouseId) {
      return await ctx.db
        .query("items")
        .withIndex("by_orgId_and_warehouseId", (q) =>
          q.eq("orgId", orgId).eq("warehouseId", filters.warehouseId!),
        )
        .order("desc")
        .paginate(paginationOpts);
    }

    return await ctx.db
      .query("items")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .paginate(paginationOpts);
  },
});

export const getBySku = query({
  args: { sku: v.string() },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return null;
    const items = await ctx.db
      .query("items")
      .withIndex("by_orgId_and_sku", (q) =>
        q.eq("orgId", orgId).eq("sku", args.sku),
      )
      .take(1);
    return items[0] ?? null;
  },
});

export const getById = query({
  args: { id: v.id("items") },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return null;
    const item = await ctx.db.get(args.id);
    if (!item || item.orgId !== orgId) return null;
    return item;
  },
});

export const create = mutation({
  args: {
    sku: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    quantity: v.number(),
    minStock: v.number(),
    unitPrice: v.optional(v.number()),
    categoryId: v.optional(v.id("categories")),
    warehouseId: v.optional(v.id("warehouses")),
  },
  handler: async (ctx, args) => {
    const { orgId } = await requireRole(ctx, "org:member");
    const id = await ctx.db.insert("items", { ...args, orgId });
    await logAuditEntry(ctx, { action: "create", entityType: "items", entityId: id });
    return id;
  },
});

export const update = mutation({
  args: {
    id: v.id("items"),
    sku: v.optional(v.string()),
    name: v.optional(v.string()),
    description: v.optional(v.string()),
    quantity: v.optional(v.number()),
    minStock: v.optional(v.number()),
    unitPrice: v.optional(v.number()),
    categoryId: v.optional(v.id("categories")),
    warehouseId: v.optional(v.id("warehouses")),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;

    const item = await ctx.db.get(id);
    if (!item || item.orgId !== (await getOrgId(ctx))) {
      throw new Error("Not found");
    }

    if (fields.unitPrice !== undefined) {
      await requireRole(ctx, "org:admin");
    } else {
      await requireRole(ctx, "org:member");
    }

    await ctx.db.patch(id, fields);
    await logAuditEntry(ctx, { action: "update", entityType: "items", entityId: id, changes: fields as Record<string, unknown> });
  },
});

export const remove = mutation({
  args: { id: v.id("items") },
  handler: async (ctx, args) => {
    const item = await ctx.db.get(args.id);
    if (!item || item.orgId !== (await getOrgId(ctx))) {
      throw new Error("Not found");
    }
    await requireRole(ctx, "org:admin");
    await ctx.db.delete(args.id);
    await logAuditEntry(ctx, { action: "delete", entityType: "items", entityId: args.id });
  },
});
