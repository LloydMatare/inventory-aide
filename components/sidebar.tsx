"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  Warehouse,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";
import { Separator } from "@/components/ui/separator";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/items", label: "Items", icon: Package },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/warehouses", label: "Warehouses", icon: Warehouse },
  { href: "/reports", label: "Reports", icon: BarChart3 },
];

const bottomItems = [
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={cn(
        "flex flex-col border-r bg-sidebar transition-all duration-300",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div className="flex h-14 items-center gap-2 border-b px-4">
        <div className={cn("flex items-center gap-2", collapsed && "justify-center w-full")}>
          <Package className="h-5 w-5 shrink-0 text-sidebar-primary" />
          {!collapsed && (
            <span className="font-semibold text-sidebar-foreground">
              Inventory Aide
            </span>
          )}
        </div>
      </div>

      <div className={cn("p-2", collapsed && "flex justify-center")}>
        <OrganizationSwitcher
          appearance={{
            elements: {
              rootBox: cn("w-full", collapsed && "w-10"),
              organizationSwitcherTrigger: cn(
                "w-full rounded-md py-2",
                collapsed && "justify-center px-0",
              ),
            },
          }}
        />
      </div>

      <Separator />

      <nav className="flex-1 space-y-1 p-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== "/dashboard" && item.href !== "/" && pathname.startsWith(item.href + "/"));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground",
                collapsed && "justify-center px-0",
              )}
            >
              <item.icon className={cn("h-4 w-4 shrink-0", !collapsed && "mr-2")} />
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      <Separator />

      <nav className="space-y-1 p-2">
        {bottomItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground",
                collapsed && "justify-center px-0",
              )}
            >
              <item.icon className={cn("h-4 w-4 shrink-0", !collapsed && "mr-2")} />
              {!collapsed && item.label}
            </Link>
          );
        })}
      </nav>

      <div className={cn("p-2", collapsed && "flex justify-center")}>
        <UserButton
          appearance={{
            elements: {
              rootBox: collapsed ? "w-10" : "w-full",
              userButtonTrigger: cn(
                "w-full rounded-md py-2",
                collapsed && "justify-center px-0",
              ),
            },
          }}
          showName={!collapsed}
        />
      </div>

      <button
        onClick={() => setCollapsed(!collapsed)}
        className={cn(
          "flex items-center justify-center p-2 text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors",
          collapsed && "px-0",
        )}
      >
        {collapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </button>
    </aside>
  );
}
