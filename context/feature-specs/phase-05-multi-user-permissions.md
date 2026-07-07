# Phase 5: Multi-user & Permissions

**Goal**: Role-based access within each org.

## Tasks

1. **Clerk organization roles**
   - Define roles: `org:admin`, `org:member`
   - Configure in Clerk Dashboard (admin, member)
   - Use Clerk's built-in role system

2. **Convex permission helpers**
   - Create `convex/permissions.ts` with:
     - `getOrgId()` — extracts orgId from identity
     - `requireOrgAuth()` — ensures authenticated + has org
     - `requireRole(role)` — checks user has minimum role
   - Use in all mutations

3. **Guard mutations by role**
   - Admin-only: delete items, delete categories, delete warehouses
   - Admin-only: update item pricing
   - Admin + Member: create/update items, stock movements
   - Viewer: read all data

4. **Guard UI**
   - Hide delete buttons for non-admins
   - Disable edit fields for non-admins where appropriate
   - Show/hide UI sections based on role

5. **Organization management**
   - Add OrganizationProfile page for managing members
   - Invite members from within the app
   - Show member list with roles

## Files to Create/Modify
- `convex/permissions.ts` (new)
- `convex/items.ts` (modify — add role checks)
- `convex/categories.ts` (modify — add role checks)
- `convex/warehouses.ts` (modify — add role checks)
- `convex/stockMovements.ts` (modify — add role checks)
- `app/(dashboard)/settings/page.tsx` (new — org settings)
- `components/permission-guard.tsx` (new)
- `hooks/use-role.ts` (new)
