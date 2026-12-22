# Yash Universal Audit Error Report

Date: 2026-12-22
Status: Audit complete; remediation in progress

## Baseline Verification

- Customer website: Next.js production build passed.
- Admin dashboard: Next.js production build passed.
- Customer Expo app: TypeScript check passed.
- Rider Expo app: TypeScript check passed.
- Warehouse Expo app: TypeScript check passed.
- NestJS backend: TypeScript check passed.
- Backend Jest suite: 5 suites passed, 10 tests passed.
- Prisma migration status: database schema is up to date (3 migrations found).
- Backend runtime: NestJS started with zero compilation errors and PostgreSQL connected.
- HTTP smoke: `/api/v1/health` returned 200; public category endpoint returned 200; public product endpoint returned 200.

## Confirmed Findings

### Critical

1. Payment processing is not implemented. The UI allows ONLINE and APPLE_PAY selections, but the backend only creates PENDING payments and README explicitly states that no gateway is connected.
2. The rider app has no authentication/API integration. Login is a UI-only OTP flow and delivery actions are not persisted or verified by the backend.
3. Customer catalog browsing is largely disconnected from live inventory. The website and customer app use static product arrays/cart defaults instead of authoritative backend catalog, price and stock data.
4. Public customer category/catalog endpoints are missing, while category and product APIs are protected by administrator authentication.

### High

5. The rider app exposes a "Go to Rider Home" bypass that does not authenticate and represents real action as "synced" only in local UI state.
6. The customer website starts with demo cart items and wishlist state; the customer mobile app starts with a demo cart item. This can place stale/static SKUs into real order requests and degrades stock correctness.
7. Order fulfillment, cancellation and redemption logic is mostly transactional, but it lacks dedicated payment authorization/webhook integration. Administrators can currently record payment status only through a general status endpoint.
8. API JSON parsing in the admin client throws raw SyntaxError responses instead of a consistent ApiError for malformed server responses.
9. The root `.env` contains development credential values; production deployment must replace every bootstrap/local secret and database password and must not commit secrets.

### Medium

10. Customer cookie mutations validate configured origin names, but login/register/logout accept requests before the customer origin guard is applied. This should be tested in production CORS deployments.
11. Static and mobile clients use fallback localhost API URLs; Expo devices require a reachable LAN/HTTPS API URL.
12. Admin sidebar and form layouts may not provide a true mobile-first experience for all 33 management screens.
13. Uploads are stored under a local uploads directory rather than durable/private object storage/CDN; production retention and authorization of direct asset access remain unresolved.
14. Swagger API docs are publicly mounted and expose schemas in production unless removed or protected.
15. No production database migration backup/restore procedure is documented, and no migration dry-run was possible in the current audit environment.
16. Rider live tracking, customer masking/SMS, barcode/OTP delivery, and offline synchronization are not implemented.

## Payment and External Integration Unresolved

No payment gateway provider, merchant account, callback URL, webhook signing secret or Apple Pay merchant configuration was supplied. Therefore no real payment gateway can be safely implemented without explicit provider credentials. The application must reject ONLINE/APPLE_PAY creation until integration is configured, or a provider can be selected and documented.

## Remediation Applied

- Added read-only public catalog category and product endpoints with active-category, active-product, current-price and stock filtering.
- Disabled unimplemented ONLINE and APPLE_PAY order creation; only COD is accepted and all customer UI options were updated to match.
- Removed demo cart items and demo wishlist state from customer website/mobile state initialization.
- Removed the rider "Go to Rider Home" unauthenticated bypass and changed rider preview actions to clearly indicate that no server action was recorded.
- Swagger UI is disabled in production via NODE_ENV.
- Admin API parsing now reports malformed JSON consistently instead of leaking a raw SyntaxError.
- Created a timestamped pre-change source backup outside the workspace.

## Remaining Unresolved Items

- Docker/PostgreSQL runtime is unavailable in this environment; migration and live API smoke checks could not be executed.
- Real ONLINE/APPLE_PAY gateway integration requires a provider, merchant credentials and webhook configuration.
- Rider authentication, assignment, tracking, OTP/POD, attendance and COD reconciliation require backend APIs and role/zone data.
- Catalog pages still contain static fallback data in some surfaces; public backend endpoints now exist, but frontend pages should be migrated completely to live API data before production.
- OTP/SMS delivery, durable object storage/CDN, and production secrets/proxy configuration remain operational integrations.

## Backup and Data Safety

- No existing data was deleted.
- Source backup will exclude dependency directories and local environment files.
- Database data has not been modified during the audit.
