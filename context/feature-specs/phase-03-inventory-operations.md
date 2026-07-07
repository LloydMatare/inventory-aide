# Phase 3: Inventory Operations

**Goal**: Stock movements, quantity tracking, low-stock alerts.

## Tasks

1. **Add `stockMovements` table**
   - `itemId` (Id<"items">)
   - `warehouseId` (Id<"warehouses">)
   - `type` (union: "in" | "out" | "adjust")
   - `quantity` (number — positive for in, positive for out, can be any for adjust)
   - `previousQuantity` (number)
   - `newQuantity` (number)
   - `note` (string, optional)
   - `userId` (string — Clerk user ID)
   - `orgId` (string)
   - Index: `by_itemId`, `by_orgId`, `by_orgId_and_itemId`

2. **Convex mutations**
   - `stockMovements:in` — add stock, create movement record
   - `stockMovements:out` — remove stock, fail if insufficient
   - `stockMovements:adjust` — set quantity, create adjustment record
   - Each mutation atomically updates item quantity + creates movement record

3. **Item detail page enhancement**
   - Show stock movement history table
   - "Receive Stock" modal/button
   - "Dispatch Stock" modal/button
   - "Adjust Stock" modal/button

4. **Low-stock alerts**
   - Badge on item cards when `quantity <= minStock`
   - Visual indicator: green (ok), yellow (low), red (critical/out)
   - Low-stock count in sidebar or dashboard

## Files to Create/Modify
- `convex/schema.ts` (modify — add stockMovements)
- `convex/stockMovements.ts` (new)
- `convex/items.ts` (modify — add stock-related helpers)
- `app/(dashboard)/items/[id]/page.tsx` (modify — stock history + modals)
- `components/stock-in-dialog.tsx` (new)
- `components/stock-out-dialog.tsx` (new)
- `components/stock-adjust-dialog.tsx` (new)
- `components/stock-badge.tsx` (new)
