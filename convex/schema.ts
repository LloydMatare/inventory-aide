import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  categories: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    parentId: v.optional(v.id("categories")),
    orgId: v.string(),
  }).index("by_orgId", ["orgId"])
    .index("by_orgId_and_parentId", ["orgId", "parentId"]),

  warehouses: defineTable({
    name: v.string(),
    location: v.optional(v.string()),
    orgId: v.string(),
  }).index("by_orgId", ["orgId"]),

  stockMovements: defineTable({
    itemId: v.id("items"),
    warehouseId: v.optional(v.id("warehouses")),
    type: v.union(v.literal("in"), v.literal("out"), v.literal("adjust")),
    quantity: v.number(),
    previousQuantity: v.number(),
    newQuantity: v.number(),
    note: v.optional(v.string()),
    userId: v.string(),
    orgId: v.string(),
  }).index("by_orgId", ["orgId"])
    .index("by_itemId", ["itemId"])
    .index("by_orgId_and_itemId", ["orgId", "itemId"]),

  items: defineTable({
    sku: v.string(),
    name: v.string(),
    description: v.optional(v.string()),
    quantity: v.number(),
    minStock: v.number(),
    unitPrice: v.optional(v.number()),
    categoryId: v.optional(v.id("categories")),
    warehouseId: v.optional(v.id("warehouses")),
    orgId: v.string(),
  }).index("by_orgId", ["orgId"])
    .index("by_orgId_and_categoryId", ["orgId", "categoryId"])
    .index("by_orgId_and_warehouseId", ["orgId", "warehouseId"])
    .index("by_orgId_and_sku", ["orgId", "sku"])
    .searchIndex("search_name", {
      searchField: "name",
      filterFields: ["orgId"],
    }),

  auditLog: defineTable({
    action: v.string(),
    entityType: v.string(),
    entityId: v.string(),
    changes: v.optional(v.any()),
    userId: v.string(),
    userName: v.optional(v.string()),
    orgId: v.string(),
  }).index("by_orgId", ["orgId"])
    .index("by_orgId_and_entityType", ["orgId", "entityType"]),
});
