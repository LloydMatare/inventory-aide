"use client";

import { useAuth } from "@clerk/nextjs";

export function useRole() {
  const { orgId, orgRole, isLoaded } = useAuth();
  const role = orgRole as string | undefined;
  const isAdmin = role === "org:admin";
  const isMember = role === "org:member" || role === "org:admin";
  const hasOrg = !!orgId;

  return { role, isAdmin, isMember, hasOrg, isLoaded };
}
