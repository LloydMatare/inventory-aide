# Phase 8: CRUD Functionality for All Dashboard Pages

**Goal**: Ensure every dashboard page has full Create, Read, Update, Delete (CRUD) coverage with consistent patterns.

## Pages & CRUD Status

| Page | Route | Create | Read | Update | Delete | Notes |
|------|-------|--------|------|--------|--------|-------|
| Dashboard | `/dashboard` | — | Stats, low-stock alerts, recent movements | — | — | Overview only, links to CRUD pages |
| Items | `/items` | `New Item` link + `ImportDialog` (bulk CSV) | Paginated table, search, filters | Via `/items/[id]` edit form | Admin-only via `/items/[id]` delete button | Full CRUD |
| Item Detail | `/items/[id]` | — | Detail view + stock history | Inline edit form with save | `Trash2` button (admin) | Also has stock in/out/adjust dialogs |
| New Item | `/items/new` | Create form with all fields | — | — | — | Redirects to `/items` on success |
| Import | `/items/import` | Bulk create via CSV upload | Progress/error results | — | — | Uses `importCsv` action with `csv-parse` |
| Categories | `/categories` | Inline dialog | Table list | Inline dialog (same as create, pre-filled) | Admin-only `Trash2` button | Full CRUD |
| Warehouses | `/warehouses` | Inline dialog | Table list | Inline dialog (same as create, pre-filled) | Admin-only `Trash2` button | Full CRUD |
| Reports | `/reports` | — | Charts (bar, pie) + warehouse breakdown table | — | — | Read-only analytics |
| Settings | `/settings` | — | OrganizationProfile (Clerk managed) | — | — | Delegated to Clerk UI |
| Audit Log | `/settings/audit-log` | — | Table of audit entries (admin only) | — | — | Read-only historical view |
| Server Demo | `/server` | — | Preloaded data demo | — | — | Read-only demo |

## Convex Backend CRUD Patterns

Every entity follows the same pattern:

### Query functions
- `list` — `query` with `getOrgId()` + `withIndex("by_orgId")`, returns up to 100 items
- `getById` — `query` with org ownership check, returns single doc or `null`
- `listPaginated` (items only) — uses `paginate()` with `paginationOptsValidator`

### Mutation functions
- `create` — `mutation` with `requireRole(ctx, "org:member")`, inserts doc, calls `logAuditEntry`
- `update` — `mutation` with `requireRole(ctx, "org:member")`, `ctx.db.patch()`, calls `logAuditEntry`
- `remove` — `mutation` with `requireRole(ctx, "org:admin")`, `ctx.db.delete()`, calls `logAuditEntry`

### Stock movement mutations
- `stockIn`, `stockOut`, `stockAdjust` — atomically update item quantity + create movement record

### Import
- `importCsv` — `action` with `"use node"`, uses `csv-parse/sync` server-side, calls internal mutation for bulk insert

## Client-Side CRUD Patterns

### Item CRUD
- **Create**: Dedicated page at `/items/new` with full form
- **Read**: Paginated table at `/items` with search, category/warehouse/stock-status filters
- **Update**: Inline edit form on `/items/[id]` page
- **Delete**: Admin-only delete button on `/items/[id]` page
- **Stock**: Dedicated dialogs (`StockInDialog`, `StockOutDialog`, `StockAdjustDialog`)
- **Import**: Dedicated page at `/items/import` + reusable `ImportDialog` component

### Category & Warehouse CRUD
- All operations in a single page using an inline dialog
- **Create**: `New Category` / `New Warehouse` button opens dialog
- **Read**: Table list with name + description/location
- **Update**: Pencil icon opens the same dialog pre-filled with existing values
- **Delete**: Admin-only trash icon with `confirm()` dialog

## Permission Model

| Role | Allowed Operations |
|------|-------------------|
| `org:admin` | All CRUD + delete on any entity + view audit log + set `unitPrice` |
| `org:member` | Create + update (except `unitPrice`) + stock movements |
| Unauthenticated | No access (all routes protected by middleware) |

## Files

### Convex
- `convex/items.ts` — Items CRUD + pagination
- `convex/categories.ts` — Categories CRUD
- `convex/warehouses.ts` — Warehouses CRUD
- `convex/stockMovements.ts` — Stock operations
- `convex/auditLog.ts` — Audit log helper + list
- `convex/import.ts` — CSV import action
- `convex/importHelpers.ts` — Internal bulk insert mutation
- `convex/export.ts` — CSV export action
- `convex/reports.ts` — Report queries
- `convex/permissions.ts` — Auth helpers

### Pages
- `app/(dashboard)/dashboard/page.tsx` — Dashboard overview
- `app/(dashboard)/items/page.tsx` — Items list
- `app/(dashboard)/items/[id]/page.tsx` — Item detail/edit
- `app/(dashboard)/items/new/page.tsx` — New item
- `app/(dashboard)/items/import/page.tsx` — CSV import
- `app/(dashboard)/categories/page.tsx` — Categories CRUD
- `app/(dashboard)/warehouses/page.tsx` — Warehouses CRUD
- `app/(dashboard)/reports/page.tsx` — Reports
- `app/(dashboard)/settings/page.tsx` — Org settings
- `app/(dashboard)/settings/audit-log/page.tsx` — Audit log

### Components
- `components/stock-in-dialog.tsx`
- `components/stock-out-dialog.tsx`
- `components/stock-adjust-dialog.tsx`
- `components/import-dialog.tsx`
- `components/barcode.tsx`
- `components/permission-guard.tsx`
