# Phase 6: Advanced Features

**Goal**: Bulk ops, audit trail, barcodes, reporting.

## Tasks

1. **CSV Import**
   - Convex action for parsing CSV using `"use node"`
   - Map CSV columns to item fields
   - Validate and bulk insert items
   - Progress/error reporting
   - Upload UI with file picker

2. **CSV Export**
   - Generate CSV of items server-side
   - Return file URL via Convex storage
   - Filter-aware export (only export current filtered set)

3. **Audit Log**
   - `auditLog` table: `action` (string), `entityType`, `entityId`, `changes` (object), `userId`, `orgId`
   - Helper function to auto-log mutations
   - Viewable log page for admins

4. **Barcode/QR Support**
   - Generate QR codes for item labels using `qrcode` package
   - Barcode scan input on item list (keyboard wedge mode)
   - Print label button on item detail

5. **Reporting**
   - Stock value report (quantity × unitPrice per warehouse)
   - Movement summary (total in/out per period)
   - Export reports as CSV
   - Simple charts using `recharts`

6. **Pagination**
   - Use Convex `paginate()` on all list queries
   - Page controls on item list

## Files to Create/Modify
- `convex/schema.ts` (modify — add auditLog)
- `convex/auditLog.ts` (new)
- `convex/import.ts` (new — CSV import action)
- `convex/export.ts` (new — CSV export action)
- `convex/reports.ts` (new)
- `app/(dashboard)/settings/audit-log/page.tsx` (new)
- `app/(dashboard)/reports/page.tsx` (new)
- `app/(dashboard)/items/import/page.tsx` (new)
- `components/import-dialog.tsx` (new)
- `components/barcode.tsx` (new)
- `package.json` (modify — add qrcode, recharts)
