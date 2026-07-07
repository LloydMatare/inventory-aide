"use client";

import { OrganizationProfile } from "@clerk/nextjs";
import Link from "next/link";
import { Shield } from "lucide-react";
import { useRole } from "@/hooks/use-role";

export default function SettingsPage() {
  const { isAdmin } = useRole();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your organization and members</p>
      </div>

      {isAdmin && (
        <Link
          href="/settings/audit-log"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Shield className="h-4 w-4" />
          View Audit Log
        </Link>
      )}

      <OrganizationProfile
        appearance={{
          elements: {
            rootBox: "w-full",
            card: "w-full shadow-none border",
          },
        }}
      />
    </div>
  );
}
