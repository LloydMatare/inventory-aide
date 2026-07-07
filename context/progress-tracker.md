# Inventory Aide — Progress Tracker

## Overview

Building a multi-tenant Inventory SaaS with Next.js 16, Convex, Shadcn, and Clerk Organizations.

## Phase Status

| Phase | Status | Notes |
|---|---|---|
| **Phase 1: Foundation & Infrastructure** | ✅ Completed | Middleware renamed, Convex auth configured, Shadcn v4 installed, app shell with sidebar layout, Clerk orgs + shadcn theme, `.env.example` |
| **Phase 2: Core Data Models & CRUD** | ✅ Completed | Convex schema (items/categories/warehouses), CRUD functions, full create/edit/list/delete pages |
| **Phase 3: Inventory Operations** | ✅ Completed | Stock in/out/adjust mutations + dialogs, movement history, dashboard live data + low-stock alerts |
| **Phase 4: Search, Filters & Dashboard** | ✅ Completed | Full-text search on items, category/warehouse/stock status filters, URL-based filter state, loading skeletons, enhanced dashboard |
| **Phase 5: Multi-user & Permissions** | ✅ Completed | Role-based access via Clerk org roles, `requireRole()` helper, guarded mutations, PermissionGuard component, settings page |
| **Phase 6: Advanced Features** | ✅ Completed | Import/export, audit log, barcodes, reports, pagination |
| **Phase 7: Routing & Navigation Fix** | ✅ Completed | Fixed `/dashboard/*` → `/*` route mismatch across all pages |
| **Phase 8: CRUD Functionality for All Dashboard Pages** | ✅ Completed | Full CRUD audit — items, categories, warehouses, stock operations, import/export, audit log |

## Phase 5 Details

- `convex/permissions.ts`: added `requireRole()` helper with role hierarchy (`org:admin`=100, `org:member`=50)
- Admin-only mutations: `items.remove`, `categories.remove`, `warehouses.remove`, `items.update` with `unitPrice`
- Member+ mutations: `items.create`, `items.update` (non-price), `categories.create/update`, `warehouses.create/update`, all stock movement mutations
- `hooks/use-role.ts`: returns `isAdmin`, `isMember`, `role` from Clerk's `useAuth().orgRole`
- `components/permission-guard.tsx`: wraps children, conditionally renders based on `minimumRole`
- Settings page at `/dashboard/settings` with `OrganizationProfile` for member management
- Sidebar updated with Settings nav link
- UI guarded on categories, warehouses, items list, items detail, new item pages

## Phase 4 Details

- Added `.searchIndex("search_name")` on items table for full-text search by name
- Updated `convex/items.ts` `list` query to accept `searchQuery` — uses `withSearchIndex` when provided
- Items page now has: search input (left), category/warehouse/stock-status filter dropdowns (right)
- Filter state stored in URL search params (`?q=&category=&warehouse=&stock=`) for shareable/bookmarkable links
- Client-side stock status filter (In Stock / Low Stock / Out of Stock)
- Loading skeletons for items table (5 shimmer rows) and a dedicated `ItemsSkeleton` fallback for the suspense boundary
- Dashboard already had live data from Phase 3

## Phase 3 Details

- Added `stockMovements` table to schema with indexes by orgId and itemId
- Created `convex/stockMovements.ts` with `stockIn`, `stockOut`, `stockAdjust` mutations (all atomically update item quantity + create movement record)
- Created `listByItem` query for item detail history and `listRecent` for dashboard
- Built three dialogs: `stock-in-dialog.tsx`, `stock-out-dialog.tsx` (with insufficient stock check), `stock-adjust-dialog.tsx`
- Item detail page now shows: stock action buttons (Receive/Dispatch/Adjust) + full movement history table
- Dashboard now live: reads item/category/warehouse counts, recent movements, and low-stock items table (with red border card when items are low)
- Learned: Base UI `DialogTrigger` uses `render` prop (not `asChild`) — `render={<Button />}` renders the Button as the trigger

## Phase 2 Details

- Replaced demo `numbers` table with proper schema: `categories`, `warehouses`, `items` — each with org-scoped indexes
- Created `convex/permissions.ts` helper (`getOrgId()` from `getUserIdentity().orgId`)
- Created CRUD functions in `convex/items.ts`, `convex/categories.ts`, `convex/warehouses.ts`
- Updated `convex/_generated/api.d.ts` to register new modules
- Updated `convex/myFunctions.ts` to use new items table instead of numbers
- Pages at `/dashboard/items`, `/dashboard/items/new`, `/dashboard/items/[id]` with full forms
- Pages at `/dashboard/categories` and `/dashboard/warehouses` with inline CRUD dialogs
- Learned: Shadcn v4 uses Base UI (not Radix). Button doesn't support `asChild` — use `render` prop or plain `<Link>`/`<button>` with button-variant classes. Select's `onValueChange` receives `(value | null, event)` not `(value)`.

## Phase 1 Details

- Renamed `proxy.ts` → `middleware.ts` to activate Clerk middleware
- Updated `convex/auth.config.ts` — uncommented Clerk provider with `CLERK_JWT_ISSUER_DOMAIN`
- Created `.env.example` with Clerk + Convex env var placeholders
- Installed Shadcn v4 with Tailwind v4 support — initialized via `npx shadcn@latest init --defaults`
- Added 17 Shadcn components: `button`, `card`, `input`, `label`, `select`, `badge`, `table`, `skeleton`, `dialog`, `dropdown-menu`, `separator`, `avatar`, `tabs`, `tooltip`, `popover`, `scroll-area`, `checkbox`, `alert-dialog`
- Installed `@clerk/ui` with shadcn theme applied to `ClerkProvider`
- Added `TooltipProvider` to root layout
- Created dashboard layout with collapsible sidebar (`components/sidebar.tsx`)
- Sidebar includes: OrganizationSwitcher, nav links (Dashboard/Items/Categories/Warehouses), UserButton
- Created dashboard home with stats cards (Total Items, Categories, Warehouses, Low Stock)
- Public landing page at `/` links to `/dashboard`; `/dashboard/*` is protected by middleware
- Both `tsc --noEmit` and `eslint .` pass cleanly

## How to Use

- After completing each phase, mark it as ✅ Completed and add a brief summary of what was done, any deviations from the spec, and lessons learned.
- Tag significant decisions or blockers encountered.
