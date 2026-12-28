# SmartShop contribution backlog

Planned tasks; comment before starting. Larger security changes require maintainer coordination. All examples must use fictional data.

## MVP 1 - Foundation

### 1. Document demo data lifecycle

- Difficulty: beginner
- Starting point: `docs/local-development.md`
- Acceptance: Explain reset, browser-local persistence and role switching; distinguish simulated roles from real authentication.

### 2. Add distinct fictional product artwork

- Difficulty: beginner
- Starting point: `src/demoBackend.ts, public/`
- Acceptance: Provide ten matching locally stored original or properly licensed images with attribution and descriptive alt text; no external image service required.

### 3. Add local hero banner assets

- Difficulty: beginner
- Starting point: `src/pages/Home.tsx, public/`
- Acceptance: Replace remote banner dependencies with appropriately licensed local assets and document attribution.

### 4. Document Windows and Unix development commands

- Difficulty: beginner
- Starting point: `docs/local-development.md`
- Acceptance: Provide copyable commands for CMD, PowerShell and Unix; identify which commands were actually tested.

### 5. Add environment-free quick start smoke test

- Difficulty: intermediate
- Starting point: `package.json, tests/`
- Acceptance: Verify install, build and startup without any Firebase or Supabase credentials; document result.

### 6. Improve demo data recovery

- Difficulty: intermediate
- Starting point: `src/demoBackend.ts`
- Acceptance: Handle malformed or unsupported persisted schema without crashing; test fallback and version migration.

### 7. Replace untyped demo records with domain types

- Difficulty: advanced
- Starting point: `src/demoBackend.ts, src/types.ts`
- Acceptance: Introduce typed product, order and user repositories while retaining existing demo behavior and test coverage.

### 8. Add demo persistence tests

- Difficulty: intermediate
- Starting point: `src/demoBackend.ts, tests/`
- Acceptance: Cover reload, corrupt storage and reset with controlled fixtures; avoid real browser data.

### 9. Document system architecture and role boundaries

- Difficulty: beginner
- Starting point: `docs/`
- Acceptance: Diagram customer, seller and admin flows; explain that browser permissions are not security boundaries.

### 10. Improve demo reset confirmation

- Difficulty: beginner
- Starting point: `src/pages/AdminDashboard.tsx, src/utils/dbMaintenance.ts`
- Acceptance: Clearly identify affected local records and require confirmation before reset; test cancellation.

## MVP 2 - Customer Experience

### 11. Add product price range filters

- Difficulty: beginner
- Starting point: `src/pages/Home.tsx`
- Acceptance: Allow minimum and maximum MYR price filtering; validate inverted ranges and empty results.

### 12. Add catalogue sorting controls

- Difficulty: beginner
- Starting point: `src/pages/Home.tsx`
- Acceptance: Support price ascending and descending and name sorting; preserve active search and category.

### 13. Improve empty search states

- Difficulty: beginner
- Starting point: `src/pages/Home.tsx`
- Acceptance: Show helpful empty results with clear-filter action and accessible text.

### 14. Add product stock indicators

- Difficulty: beginner
- Starting point: `src/pages/Home.tsx, src/pages/ProductDetails.tsx`
- Acceptance: Display in-stock, low-stock and unavailable states; prevent adding unavailable products.

### 15. Validate cart quantity controls

- Difficulty: intermediate
- Starting point: `src/context/CartContext.tsx, src/pages/Cart.tsx`
- Acceptance: Reject invalid quantities and enforce available stock; include zero and excess-stock tests.

### 16. Improve wishlist empty state and persistence

- Difficulty: beginner
- Starting point: `src/context/WishlistContext.tsx, src/pages/Wishlist.tsx`
- Acceptance: Provide return-to-shop action and verify wishlist restoration across refresh.

### 17. Add recently viewed products

- Difficulty: intermediate
- Starting point: `src/pages/ProductDetails.tsx`
- Acceptance: Maintain a bounded list of local product IDs and exclude removed items; no tracking service.

### 18. Add review form validation and feedback

- Difficulty: beginner
- Starting point: `src/pages/ProductDetails.tsx`
- Acceptance: Explain required rating and comment; show success and errors; prevent blank reviews.

### 19. Add printable fictional order summary

- Difficulty: intermediate
- Starting point: `src/pages/OrderTracking.tsx`
- Acceptance: Generate a print-friendly order summary with unique ID, MYR totals and prominent demo notice.

### 20. Improve checkout confirmation page

- Difficulty: intermediate
- Starting point: `src/pages/Checkout.tsx`
- Acceptance: Show generated order ID, computed total and navigation to tracking; no real payment information.

## MVP 3 - Nexus ERP and Seller Center

### 21. Add ERP overview tab with sales charts

- Difficulty: intermediate
- Starting point: `src/pages/AdminDashboard.tsx`
- Acceptance: Calculate chart series from fictional orders, define revenue status inclusion and display empty state.

### 22. Add order date range filters

- Difficulty: beginner
- Starting point: `src/pages/AdminDashboard.tsx`
- Acceptance: Filter by inclusive date range; document timezone behavior and test boundaries.

### 23. Add low-stock inventory view

- Difficulty: beginner
- Starting point: `src/pages/AdminDashboard.tsx`
- Acceptance: Display products below a documented configurable threshold; preserve seller scope.

### 24. Add inventory stock editing validation

- Difficulty: intermediate
- Starting point: `src/pages/AdminDashboard.tsx, src/demoBackend.ts`
- Acceptance: Accept nonnegative integer stock only, reject invalid updates and verify seller ownership behavior.

### 25. Add fictional inventory CSV export

- Difficulty: intermediate
- Starting point: `src/pages/AdminDashboard.tsx, tests/`
- Acceptance: Export visible inventory only, escape CSV cells including formula-leading content, test commas and quotes.

### 26. Harden existing transaction CSV export

- Difficulty: intermediate
- Starting point: `src/pages/AdminDashboard.tsx, tests/`
- Acceptance: Verify MYR amounts and seller-specific lines; prevent spreadsheet formula interpretation and add tests.

### 27. Add order status transition rules

- Difficulty: intermediate
- Starting point: `src/demoBackend.ts, src/pages/AdminDashboard.tsx`
- Acceptance: Define permitted transitions and prevent invalid jumps or reversal; test both management roles.

### 28. Add seller-specific fulfillment workflow design

- Difficulty: advanced
- Starting point: `src/demoBackend.ts, docs/`
- Acceptance: Design and test independent fulfillment states for multi-seller orders without granting whole-order control.

### 29. Add user registry role filters

- Difficulty: beginner
- Starting point: `src/pages/AdminDashboard.tsx`
- Acceptance: Filter fictional users by customer, seller and administrator; show count and empty state.

### 30. Add ERP revenue calculation tests

- Difficulty: intermediate
- Starting point: `src/pages/AdminDashboard.tsx, tests/`
- Acceptance: Define which order statuses count toward revenue and verify seller totals, empty dataset and refunds policy.

## MVP 4 - Quality and Accessibility

### 31. Audit and improve keyboard navigation

- Difficulty: intermediate
- Starting point: `src/App.tsx, src/pages/`
- Acceptance: Verify keyboard operation, visible focus and sensible tab sequence for storefront and ERP.

### 32. Improve mobile ERP sidebar

- Difficulty: intermediate
- Starting point: `src/pages/AdminDashboard.tsx`
- Acceptance: Add usable collapsed navigation at narrow widths with keyboard and touch support.

### 33. Complete English and Malay demo translations

- Difficulty: beginner
- Starting point: `src/i18n/translations.ts, src/pages/`
- Acceptance: Translate demo banner, role selector and management labels consistently; verify language switching.

### 34. Audit contrast and form labels

- Difficulty: beginner
- Starting point: `src/index.css, src/pages/`
- Acceptance: Address low-contrast text and missing accessible form names; record measured checks.

### 35. Add lazy loading for product images

- Difficulty: beginner
- Starting point: `src/pages/Home.tsx`
- Acceptance: Use appropriate loading behavior and dimensions; verify layout stability and above-fold behavior.

### 36. Split large routes into lazy-loaded chunks

- Difficulty: intermediate
- Starting point: `src/App.tsx, vite.config.ts`
- Acceptance: Load ERP and other heavy routes on demand with loading fallback; compare actual build output.

### 37. Add browser customer journey regression

- Difficulty: intermediate
- Starting point: `tests/`
- Acceptance: Automate role selection, cart, simulated checkout and order tracking on fictional data.

### 38. Add browser seller and admin journeys

- Difficulty: advanced
- Starting point: `tests/`
- Acceptance: Verify role switching, inventory management and admin-only views; confirm customer denied management UI.

### 39. Add responsive viewport regression checks

- Difficulty: intermediate
- Starting point: `tests/`
- Acceptance: Verify catalogue, detail page and ERP at narrow and desktop viewport widths; capture actual results.

### 40. Add static hosting and deep-link documentation

- Difficulty: beginner
- Starting point: `docs/`
- Acceptance: Explain Vite build, SPA fallback and deployment without database credentials; test supported host or mark unverified.

## MVP 5 - Supabase and PostgreSQL

### 41. Review PostgreSQL starter schema

- Difficulty: advanced
- Starting point: `supabase/migrations/`
- Acceptance: Validate existing draft on a disposable database; document foreign keys, constraints and missing migrations.

### 42. Implement Supabase mode configuration

- Difficulty: intermediate
- Starting point: `src/, .env.example`
- Acceptance: Keep demo as default; validate optional project URL and publishable key; fail closed on invalid configuration.

### 43. Implement Supabase Auth adapter

- Difficulty: advanced
- Starting point: `src/context/AuthContext.tsx, supabase/`
- Acceptance: Add real sign-in and sign-out in optional mode; create profiles through trusted provisioning; keep demo separate.

### 44. Implement database role authorization

- Difficulty: advanced
- Starting point: `supabase/migrations/, tests/`
- Acceptance: Use trusted role assignment and RLS policies; prove customers cannot self-promote or read another customer's data.

### 45. Implement PostgreSQL product repository

- Difficulty: advanced
- Starting point: `src/, supabase/`
- Acceptance: Read catalogue and authorize product writes by owner/admin; preserve demo repository and test denial.

### 46. Implement atomic PostgreSQL checkout

- Difficulty: advanced
- Starting point: `supabase/migrations/, tests/`
- Acceptance: Compute prices from catalog, lock stock and create order and lines in one transaction; test oversell and rollback.

### 47. Implement scoped seller order queries

- Difficulty: advanced
- Starting point: `supabase/migrations/, tests/`
- Acceptance: Expose only authorized seller line items and required fulfillment fields; test mixed-seller isolation.

### 48. Add repeatable fictional SQL seed data

- Difficulty: intermediate
- Starting point: `supabase/`
- Acceptance: Seed only disposable development databases, with deterministic records and explicit guard against production use.

### 49. Add database RLS regression suite

- Difficulty: advanced
- Starting point: `supabase/, tests/`
- Acceptance: Verify anonymous, customer, seller and admin allow/deny matrix on disposable database; include cross-account attempts.

### 50. Document full-stack Supabase setup

- Difficulty: intermediate
- Starting point: `docs/supabase-migration.md`
- Acceptance: Provide setup, migrations, test instructions and limits; never ask for service-role keys in frontend or issue comments.
