import { query, mutation } from "./_generated/server";

export const whoami = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return { authenticated: false };
    const claims: Record<string, unknown> = {};
    for (const key of Object.keys(identity)) {
      const val = (identity as Record<string, unknown>)[key];
      if (typeof val === "string" || typeof val === "boolean" || val === null) {
        claims[key] = val;
      }
    }
    return {
      authenticated: true,
      subject: identity.subject,
      orgId: identity.orgId ?? null,
      orgRole: identity.orgRole ?? null,
      tokenIdentifier: identity.tokenIdentifier,
      allClaims: claims,
    };
  },
});

export const debugAuth = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const claims: Record<string, unknown> = {};
    for (const key of Object.keys(identity)) {
      const val = (identity as Record<string, unknown>)[key];
      if (typeof val === "string" || typeof val === "boolean" || val === null) {
        claims[key] = val;
      }
    }
    return {
      subject: identity.subject,
      orgId: identity.orgId ?? null,
      orgRole: identity.orgRole ?? null,
      tokenIdentifier: identity.tokenIdentifier,
      allClaims: claims,
    };
  },
});
