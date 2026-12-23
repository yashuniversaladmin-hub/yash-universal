# FINAL FIXED FILES — YASH UNIVERSAL

## Files Created

- `backend/src/shared/uuid.validation.ts` — PostgreSQL-compatible UUID regex, `@IsPgUuid()` validator decorator, `isPgUuid()`, `PgUuidPipe`, and `OptionalPgUuidPipe`.
- `backend/src/shared/origin.validation.ts` — Shared `getAllowedOrigins()` and `assertAllowedOriginIfPresent()` helper for auth mutation origin checks.
- `backend/test/uuid.validation.spec.ts` — Unit tests verifying deterministic `md5(...)::uuid` acceptance and malformed UUID rejection.
- `backend/test/origin.validation.spec.ts` — Unit tests verifying allowed/missing/untrusted `Origin` handling.
- `FINAL_PROJECT_AUDIT.md` — End-to-end audit report.
- `FINAL_FIXED_FILES.md` — This manifest of created and modified files.
- `FINAL_TEST_REPORT.md` — Observed build, typecheck, unit test, runtime, and security test results.
- `FINAL_REMAINING_ISSUES.md` — Unconnected features, dependency advisories, and operational prerequisites.

## Files Modified

### Backend (`backend/`)
- `backend/tsconfig.build.json` — Restricted `include` to `src/**/*.ts` so `nest build` emits `dist/main.js` matching `start:prod`.
- `backend/src/main.ts` — Disabled `x-powered-by`, added security response headers, reused `getAllowedOrigins()`, and returned `ForbiddenException` (HTTP 403) for disallowed CORS origins.
- `backend/src/auth/auth.controller.ts` — Added `Origin` validation on login/logout and rate-limit throttling on admin login.
- `backend/src/auth/auth.guard.ts` — Pinned JWT verification to `HS256`, required configured `AUTH_JWT_SECRET`, and verified active admin account status in PostgreSQL.
- `backend/src/customers/customers.controller.ts` — Added `Origin` validation on register/login/logout.
- `backend/src/customers/customer-auth.guard.ts` — Pinned JWT verification to `HS256`, reused `getAllowedOrigins()`, and verified active customer account status in PostgreSQL.
- `backend/src/products/products.controller.ts` — Replaced `ParseUUIDPipe` with `PgUuidPipe` / `OptionalPgUuidPipe`.
- `backend/src/products/products.service.ts` — Used consistent `now` timestamp per catalog price query.
- `backend/src/products/dto/create-product.dto.ts` — Switched `categoryId` and `warehouseId` to `@IsPgUuid()`.
- `backend/src/products/dto/update-product.dto.ts` — Switched `categoryId` to `@IsPgUuid()`.
- `backend/src/products/dto/list-products.dto.ts` — Switched `categoryId` to `@IsPgUuid()`.
- `backend/src/categories/categories.controller.ts` — Replaced `ParseUUIDPipe` with `PgUuidPipe`.
- `backend/src/categories/dto/create-category.dto.ts` — Switched `parentId` to `@IsPgUuid()`.
- `backend/src/categories/dto/update-category.dto.ts` — Allowed nullable `parentId` with `@IsPgUuid()` when clearing a parent category.
- `backend/src/inventory/inventory.service.ts` — Replaced `isUUID` with `isPgUuid`.
- `backend/src/inventory/dto/adjust-inventory.dto.ts` — Switched `productId` and `warehouseId` to `@IsPgUuid()`.
- `backend/src/orders/orders.controller.ts` — Replaced `ParseUUIDPipe` with `PgUuidPipe`.
- `backend/src/orders/orders.service.ts` — Required `category: { active: true }` during order line validation.
- `backend/src/orders/dto/create-order.dto.ts` — Switched `redemptionId` to `@IsPgUuid()`.
- `backend/src/customers/dto/create-product-review.dto.ts` — Switched `orderItemId` to `@IsPgUuid()`.
- `backend/src/membership/membership.controller.ts` — Added `PgUuidPipe` on membership/tier/reward/redemption UUID parameters.
- `backend/src/membership/membership.service.ts` — Clarified boolean precedence in reward discount validation.
- `backend/src/membership/dto/membership.dto.ts` — Switched UUID fields to `@IsPgUuid()`, added `IsNumber({ maxDecimalPlaces: 2 })`, and added `toOptionalNumber` transform for nullable numeric fields.

### Customer Website (`customer-website/`)
- `customer-website/src/lib/catalog.ts` — Added `resolveCatalogImageUrl()` to resolve `/uploads/...` paths against the API origin.
- `customer-website/src/components/IntroVideoGate.tsx` — Made intro video play once per session, respect `prefers-reduced-motion`, and include a `Skip Intro` button + safety timeout.
- `customer-website/src/app/globals.css` — Cleaned up font-family fallbacks (`Inter`, `Noto Sans Arabic`, system UI).
- `customer-website/src/context/StoreContext.tsx` — Added `localStorage` persistence for cart/wishlist, stock clamping, and logout state cleanup.
- `customer-website/src/components/Header.tsx` — Updated replacement link label and added accessible language toggle `aria-label`.
- `customer-website/src/components/ProductCard.tsx` — Added image fallback handling, stock-capped `+` button, and resolved relative upload URLs.
- `customer-website/src/app/page.tsx` — Updated payment hero text to reflect Cash on Delivery and live catalog badge.
- `customer-website/src/app/categories/page.tsx` — Updated live catalog badge and Arabic loading text.
- `customer-website/src/app/products/page.tsx` — Synced category filter with URL query parameters and memoized filtering/sorting.
- `customer-website/src/app/products/[id]/page.tsx` — Removed static `PRODUCTS` fallback; loads live product detail from `/catalog/products/:id` with stock-clamped quantity and cart feedback.
- `customer-website/src/app/search/page.tsx` — Connected search results to live `/catalog/products?search=...`.
- `customer-website/src/app/wishlist/page.tsx` — Connected wishlist display to live `/catalog/products`.
- `customer-website/src/app/cart/page.tsx` — Added stock-capped increment, accessible controls, and product detail links.
- `customer-website/src/app/checkout/page.tsx` — Prevented empty-cart checkout progression and cleared expired/invalid `selectedRedemptionId`.
- `customer-website/src/app/payment/page.tsx` — Reset `idempotencyKey` when cart/address/redemption changes; added `crypto.randomUUID()` fallback.
- `customer-website/src/app/location/page.tsx` — Validated minimum address length and reset saved indicator on zone/address edits.
- `customer-website/src/app/membership/page.tsx` — Fixed VIP preview button contrast, added `crypto.randomUUID()` fallback, and added pending-cancellation loading state.
- `customer-website/src/app/orders/page.tsx` — Added verified-purchase review submission (`POST /customers/reviews`) for delivered & paid orders.
- `customer-website/src/app/tracking/page.tsx` — Connected order tracking timeline to live `GET /orders` data.
- `customer-website/src/app/replacement/page.tsx` — Labeled workflow clearly as UI preview only.
- `customer-website/src/app/support/page.tsx` — Labeled support form honestly as preview/not connected.

### Admin Dashboard (`admin-dashboard/`)
- `admin-dashboard/src/lib/api.ts` — Wrapped `fetch()` network errors in `ApiError` and handled absolute URLs in `apiAssetUrl()`.
- `admin-dashboard/src/app/globals.css` — Cleaned up font-family fallbacks.
- `admin-dashboard/src/components/AdminShell.tsx` — Added responsive mobile navigation drawer, reused `apiGet`/`apiPost`, and wired global search to `/products?search=...`.
- `admin-dashboard/src/app/page.tsx` — Replaced static `INITIAL_ORDERS`/hardcoded KPIs with live `/admin/orders`, `/products`, and `/inventory` queries.
- `admin-dashboard/src/app/finance/page.tsx` — Replaced static mock payment rows with live `/admin/orders` payment states.
- `admin-dashboard/src/app/[section]/page.tsx` — Removed fake `AUD-...` audit banner and disabled unimplemented preview action buttons.
- `admin-dashboard/src/app/riders/page.tsx` — Marked rider table honestly as a specification preview.
- `admin-dashboard/src/app/categories/page.tsx` — Preserved and allowed clearing `parentId` when editing categories.
- `admin-dashboard/src/app/products/page.tsx` — Supported `?search=` URL parameter, numeric price comparison, and available vs. on-hand stock display.
- `admin-dashboard/src/app/memberships/page.tsx` — Cleared form/idempotency keys only after successful mutations and added Cancel Edit button for rewards.
- `admin-dashboard/src/app/warehouse/page.tsx` — Added `overflow-x-auto` wrapper for responsive table scrolling.

### Customer Mobile App (`customer-app/`)
- `customer-app/src/customer-api.ts` — Added `resolveCustomerMediaUrl()` for relative `/uploads/...` images.
- `customer-app/src/AppContext.tsx` — Added `updateCartQty`, `removeFromCart`, stock-capped `addToCart`, and logout state cleanup.
- `customer-app/app/index.tsx` — Muted intro video, added `Skip` button, and added 12s fallback timeout.
- `customer-app/app/(tabs)/cart.tsx` — Restored missing `useApp()` hook and added empty-cart state plus quantity/remove controls.
- `customer-app/app/(tabs)/home.tsx` — Connected home screen to live `/catalog/products`.
- `customer-app/app/(tabs)/categories.tsx` — Connected categories screen to live `/catalog/categories`.
- `customer-app/app/(tabs)/search.tsx` — Connected search screen to live `/catalog/products` with category filter support.
- `customer-app/src/MembershipSection.tsx` — Added per-redemption cancellation busy state and Arabic label.
- `customer-app/app/flow/[screen].tsx` — Fixed import order, prevented empty-cart submission, reset `orderKey` on cart/zone/redemption changes, and labeled `19-replacement` as preview.

### Warehouse & Rider Apps & Workspace Configs
- `warehouse-app/app/_layout.tsx` — Registered `screen/membership` header title.
- `warehouse-app/app/dashboard.tsx` — Added working Sign Out button and marked preview screens clearly.
- `warehouse-app/app/screen/[id].tsx` — Connected `09-stock-overview` to live `GET /inventory` API and marked other screens as previews.
- `rider-app/app/home.tsx` — Marked shift toggle honestly as local preview.
- `.vscode/check-postgres.ps1` — Read PostgreSQL port dynamically from `backend/.env` (defaulting to `5432`).
- `.vscode/launch.json` & `.vscode/tasks.json` — Updated PostgreSQL check task label.
- `api-test-collections/run-smoke-tests.ps1` — Added live catalog category/product/detail smoke checks and `-SkipDocs` switch.
