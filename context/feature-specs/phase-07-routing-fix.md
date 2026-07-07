# Phase 7: Routing & Navigation Fix

**Goal**: Fix pre-existing routing mismatch where dashboard pages were unreachable due to incorrect URL paths.

## Problem

The `(dashboard)` route group in Next.js creates routes at the parent level — `app/(dashboard)/items/page.tsx` maps to `/items`, not `/dashboard/items`. However, all sidebar links, `router.push()` calls, and `<Link>` references used `/dashboard/*` prefixes, causing 404s on every dashboard sub-page.

## Changes

### `components/sidebar.tsx`
- Changed nav item `href` values from `/dashboard/items` → `/items`, `/dashboard/categories` → `/categories`, etc.
- Fixed active-link detection to use strict prefix matching (`pathname.startsWith(item.href + "/")`) instead of loose matching to avoid false positives.

### `middleware.ts`
- Extended `isProtectedRoute` to match all actual dashboard routes (`/items`, `/categories`, `/warehouses`, `/reports`, `/settings`) in addition to `/dashboard`.

### App pages
- Updated all `href` attributes in `<Link>` components across every page in `app/(dashboard)/` to remove the `/dashboard` prefix.
- Updated all `router.push()` and `router.replace()` calls to remove the `/dashboard` prefix.

### Files Modified
- `components/sidebar.tsx`
- `middleware.ts`
- `app/(dashboard)/dashboard/page.tsx`
- `app/(dashboard)/items/page.tsx`
- `app/(dashboard)/items/[id]/page.tsx`
- `app/(dashboard)/items/new/page.tsx`
- `app/(dashboard)/items/import/page.tsx`
- `app/(dashboard)/settings/page.tsx`
- `app/(dashboard)/settings/audit-log/page.tsx`

## Verification

- `npx next build` passes with zero TypeScript errors
- `npx eslint .` passes with zero lint errors
- All routes render correctly at their actual paths (`/items`, `/categories`, `/warehouses`, `/reports`, `/settings`, `/settings/audit-log`)
