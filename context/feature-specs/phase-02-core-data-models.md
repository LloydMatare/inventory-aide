# Phase 2: Core Data Models & CRUD

**Goal**: Convex schema + full CRUD for items, categories, warehouses.

## Tasks

1. **Replace demo schema**
   - Remove `numbers` table
   - Add `categories`, `warehouses`, `items` tables

2. **Schema design**

   **`categories`** table:
   - `_id`, `_creationTime`
   - `name` (string)
   - `description` (string, optional)
   - `parentId` (Id<"categories">, optional — for hierarchy)
   - `orgId` (string — Clerk org ID)
   - Index: `by_orgId`, `by_orgId_and_parentId`

   **`warehouses`** table:
   - `_id`, `_creationTime`
   - `name` (string)
   - `location` (string, optional)
   - `orgId` (string)
   - Index: `by_orgId`

   **`items`** table:
   - `_id`, `_creationTime`
   - `sku` (string, unique within org)
   - `name` (string)
   - `description` (string, optional)
   - `quantity` (number)
   - `minStock` (number, default 0)
   - `unitPrice` (number, optional)
   - `categoryId` (Id<"categories">, optional)
   - `warehouseId` (Id<"warehouses">, optional)
   - `imageId` (string, optional — storage ID)
   - `orgId` (string)
   - Index: `by_orgId`, `by_orgId_and_categoryId`, `by_orgId_and_warehouseId`, `by_sku`

3. **Convex functions**

   **Items**:
   - `items:create` — mutation with validation
   - `items:update` — mutation with patch
   - `items:remove` — mutation
   - `items:list` — query with optional filters, paginated
   - `items:getById` — query

   **Categories**:
   - `categories:create`, `categories:update`, `categories:remove`, `categories:list`, `categories:getById`

   **Warehouses**:
   - `warehouses:create`, `warehouses:update`, `warehouses:remove`, `warehouses:list`, `warehouses:getById`

4. **Pages**

   - `/dashboard/items` — table with all items
   - `/dashboard/items/new` — create form
   - `/dashboard/items/[id]` — edit form
   - `/dashboard/categories` — list with CRUD
   - `/dashboard/warehouses` — list with CRUD

5. **All queries scoped by `orgId`**
   - Extract `orgId` from `(await auth.getUserIdentity())?.orgId`
   - Every query/mutation checks org context

## Files to Create/Modify
- `convex/schema.ts` (modify)
- `convex/items.ts` (new)
- `convex/categories.ts` (new)
- `convex/warehouses.ts` (new)
- `convex/_generated/` (auto-regenerated)
- `app/(dashboard)/items/page.tsx` (new)
- `app/(dashboard)/items/new/page.tsx` (new)
- `app/(dashboard)/items/[id]/page.tsx` (new)
- `app/(dashboard)/categories/page.tsx` (new)
- `app/(dashboard)/warehouses/page.tsx` (new)
