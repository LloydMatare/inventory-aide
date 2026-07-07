# Phase 4: Search, Filters & Dashboard

**Goal**: Find items fast, see key metrics.

## Tasks

1. **Search**
   - Add search index on `items` table for name/SKU search
   - Search input in items list header
   - Real-time filtering as user types
   - Use Convex `withIndex` + regex or search field

2. **Filtering**
   - Category filter dropdown (populated from categories list)
   - Warehouse filter dropdown
   - Stock status filter: All / In Stock / Low Stock / Out of Stock
   - Filter state in URL search params for shareable links

3. **Dashboard page**
   - Stats cards: Total Items, Total Categories, Total Warehouses
   - Low-stock count card
   - Recent stock movements (last 10)
   - Quick action buttons: Add Item, Receive Stock

4. **Loading states**
   - Skeleton components using Shadcn `Skeleton`
   - Loading states for all list and detail pages

## Files to Create/Modify
- `app/(dashboard)/page.tsx` (modify — dashboard stats)
- `app/(dashboard)/items/page.tsx` (modify — search + filters)
- `components/search-input.tsx` (new)
- `components/filter-bar.tsx` (new)
- `components/dashboard-stats.tsx` (new)
- `components/loading-skeleton.tsx` (new)
- `convex/items.ts` (modify — add search query)
- `convex/dashboard.ts` (new — dashboard stats queries)
