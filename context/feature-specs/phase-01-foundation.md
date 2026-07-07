# Phase 1: Foundation & Infrastructure

**Goal**: Working auth, Shadcn ready, app shell with navigation.

## Tasks

1. **Rename `proxy.ts` → `middleware.ts`**
   - Clerk middleware is not active because Next.js requires `middleware.ts`
   - Rename file at project root

2. **Create `.env.local` template**
   - `NEXT_PUBLIC_CONVEX_URL`
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`
   - `CLERK_JWT_ISSUER_DOMAIN`

3. **Configure Convex auth**
   - Uncomment Clerk provider in `convex/auth.config.ts`
   - Set `domain: process.env.CLERK_JWT_ISSUER_DOMAIN`

4. **Install & configure Shadcn**
   - Run `npx shadcn@latest init` with Tailwind v4
   - Add base components: `button`, `card`, `input`, `label`, `dialog`, `select`, `badge`, `table`
   - Add `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`

5. **Create app shell with navigation**
   - Sidebar with links: Dashboard, Items, Categories, Warehouses
   - Top bar with `OrganizationSwitcher` and `UserButton`
   - Responsive layout (collapsible sidebar on mobile)

6. **Organization setup**
   - Add `<OrganizationSwitcher>` in the sidebar
   - Create org creation flow (Clerk handles this natively)
   - Route all data queries by `orgId`

7. **Create `cn()` utility**
   - `@/lib/utils.ts` with `clsx` + `tailwind-merge`

## Key Decisions
- Use Clerk Organizations for multi-tenancy
- Route groups: `(dashboard)/` for authenticated pages
- All Convex queries scoped to current org

## Files to Create/Modify
- `middleware.ts` (rename from proxy.ts)
- `.env.local` (new)
- `convex/auth.config.ts` (modify)
- `convex/schema.ts` (modify - start with org-aware tables)
- `app/layout.tsx` (modify)
- `app/(dashboard)/layout.tsx` (new)
- `app/(dashboard)/page.tsx` (new)
- `lib/utils.ts` (new)
- `components/ui/` (shadcn generated)
