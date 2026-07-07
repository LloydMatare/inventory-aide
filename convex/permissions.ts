import type { QueryCtx, MutationCtx } from "./_generated/server";

export async function getOrgId(ctx: QueryCtx | MutationCtx): Promise<string> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");
  const orgId = (identity as Record<string, unknown>).org_id as string | undefined;
  if (!orgId) throw new Error("No organization selected");
  return orgId;
}

export async function tryGetOrgId(ctx: QueryCtx | MutationCtx): Promise<string | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  const orgId = (identity as Record<string, unknown>).org_id as string | undefined;
  return orgId ?? null;
}

const ROLE_HIERARCHY: Record<string, number> = {
  "org:admin": 100,
  "org:member": 50,
};

export async function requireRole(
  ctx: MutationCtx,
  minimumRole: "org:admin" | "org:member",
): Promise<{ identity: NonNullable<Awaited<ReturnType<typeof ctx.auth.getUserIdentity>>>; orgId: string }> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new Error("Not authenticated");

  const orgId = (identity as Record<string, unknown>).org_id as string | undefined;
  if (!orgId) throw new Error("No organization selected");

  const userLevel = ROLE_HIERARCHY[(identity as Record<string, unknown>).org_role as string] ?? 0;
  const requiredLevel = ROLE_HIERARCHY[minimumRole];

  if (userLevel < requiredLevel) {
    throw new Error("Insufficient permissions");
  }

  return { identity, orgId };
}
