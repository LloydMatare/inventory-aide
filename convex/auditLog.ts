import { v } from "convex/values";
import { query, type MutationCtx } from "./_generated/server";
import { tryGetOrgId } from "./permissions";

export async function logAuditEntry(
  ctx: MutationCtx,
  args: {
    action: string;
    entityType: string;
    entityId: string;
    changes?: Record<string, unknown>;
  },
) {
  const identity = await ctx.auth.getUserIdentity();
  const orgId = identity?.orgId as string | undefined;
  if (!identity || !orgId) return;

  await ctx.db.insert("auditLog", {
    action: args.action,
    entityType: args.entityType,
    entityId: args.entityId,
    changes: args.changes,
    userId: identity.subject,
    userName: identity.name ?? undefined,
    orgId,
  });
}

export const list = query({
  args: {
    entityType: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const orgId = await tryGetOrgId(ctx);
    if (!orgId) return [];

    if (args.entityType) {
      return await ctx.db
        .query("auditLog")
        .withIndex("by_orgId_and_entityType", (q) =>
          q.eq("orgId", orgId).eq("entityType", args.entityType!),
        )
        .order("desc")
        .take(100);
    }

    return await ctx.db
      .query("auditLog")
      .withIndex("by_orgId", (q) => q.eq("orgId", orgId))
      .order("desc")
      .take(100);
  },
});
