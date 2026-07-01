## Implementation Plan

### 1) Fix seller media/logo upload immediately
- Create or align storage usage so product images and seller logos/banners upload to existing buckets instead of missing buckets.
- Update `ImageUpload`, `SellerImageUpload`, and seller profile/product upload paths to use the existing private `media` bucket with signed URLs, or make the bucket public if product/seller images must display publicly.
- Add safe upload validation, clearer error messages, and prevent the current “Bucket not found” failure shown in the screenshot.

### 2) Seed many categories and subcategories
- Add an idempotent category seed migration for IndiaMART-like B2B taxonomy:
  - Industrial Machinery
  - Apparel & Textiles
  - Electronics & Electrical
  - Chemicals
  - Construction & Building Materials
  - Packaging & Printing
  - Food & Agriculture
  - Automobile Parts
  - Medical & Healthcare
  - Furniture & Hardware
  - Tools & Equipment
  - Services
- Add multiple subcategories under each parent with slugs, descriptions, icons, display order, and active status.
- Avoid duplicate inserts by slug so the seed can run safely once.

### 3) Make public buyer enquiry frictionless
- Replace buyer enquiry forms with a 2-field flow: name and mobile number.
- Remove login requirement for public buyers on enquiry submission.
- Store public enquiries as leads with `guest_name`, `guest_phone`, product/category/seller context, and status `new`.
- Keep optional product/quantity context in metadata/message where available, but do not ask public buyers for email/login.

### 4) Route posted requirements to admin first
- Change Post Requirement so public buyers can submit without login.
- Store new requirements with an admin-review status such as `pending_admin` instead of directly exposing them to sellers.
- Tighten requirement visibility so sellers do not see unassigned requirements automatically.
- Admin will see all submitted requirements first.

### 5) Admin assigns requirements/leads to multiple sellers by category
- Add an admin assignment UI in `ManageLeads` or a new admin requirements section:
  - filter pending requirements by category/city/status
  - view buyer contact and requirement details
  - show eligible sellers for the selected category
  - allow multiple seller selection
  - assign selected requirement to selected sellers
- Use `lead_assignments` and/or generated seller-specific lead rows so assigned sellers receive only admin-approved leads.
- Update seller lead inbox/matched leads to show assigned leads only, not every open requirement.

### 6) Search and categories IndiaMART-style UI
- Redesign `/categories` into dense B2B grid cards with parent category columns, subcategory links, counts, and “View all” actions.
- Redesign `/search` into IndiaMART-like product result cards:
  - larger product image
  - supplier name, city, verification/trust badges
  - price/MOQ
  - quick “Get Best Price” enquiry CTA
  - mobile filter drawer instead of a permanent cramped sidebar
- Keep existing React Router navigation and SEO-friendly slugs.

### 7) Mobile UI/UX improvements
- Improve header actions for mobile: prominent search, post requirement CTA, compact seller login.
- Make product cards, category grids, dialogs, and dashboard tables responsive.
- Convert wide admin/seller tables to mobile-friendly cards where needed.
- Ensure upload dialogs, enquiry forms, and tabs do not overflow on small screens.

### 8) IndiaMART-like lead attraction features
- Add quick CTAs across public pages: “Get Best Price”, “Post Requirement”, “Call Supplier” where data exists.
- Add trust/verification badges and supplier location signals in search/product/category cards.
- Add buyer-friendly copy focused on fast quotes without forcing login.

### Technical Details
- Database changes will use Supabase migrations only.
- Storage bucket creation/update will use Supabase storage tools, not SQL bucket writes.
- Any new public table access will include grants and RLS policies.
- Sensitive buyer phone data will remain admin/assigned-seller visible only, not public.
- Existing `types.ts` will not be manually edited; it will be regenerated after approved migrations.

### Validation
- Verify media/logo/product upload no longer shows “Bucket not found”.
- Verify anonymous enquiry submission works with only name and mobile.
- Verify anonymous requirement submission lands in admin review and does not appear to sellers until assigned.
- Verify admin can assign one requirement to multiple category-matched sellers.
- Verify search/categories and key public pages work on mobile width.