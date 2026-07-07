"use client";

import type { ReactNode } from "react";
import { useRole } from "@/hooks/use-role";

type MinimumRole = "org:admin" | "org:member";

interface PermissionGuardProps {
  children: ReactNode;
  minimumRole: MinimumRole;
  fallback?: ReactNode;
}

export function PermissionGuard({ children, minimumRole, fallback }: PermissionGuardProps) {
  const { isAdmin, isMember } = useRole();

  const hasAccess = minimumRole === "org:admin" ? isAdmin : isMember;

  if (!hasAccess) return fallback ?? null;
  return <>{children}</>;
}
