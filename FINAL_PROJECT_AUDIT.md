# FINAL PROJECT AUDIT — YASH UNIVERSAL

**Audit Date:** 2026-12-23  
**Workspace:** `D:\current projet yash universal\yash-universal`

## 1. Scope & Files Inspected

A full-repository scan identified **217 non-generated source/config files** across six modules:

- **`backend/`**: NestJS 11 + Prisma 6 + PostgreSQL 16 API (`src/auth`, `src/audit`, `src/categories`, `src/customers`, `src/inventory`, `src/membership`, `src/orders`, `src/products`, `src/shared`, `src/warehouses`, `prisma/schema.prisma`, 5 migrations, `scripts/create-admin.ts`, and 7 Jest test suites).
- **`customer-website/`**: Next.js 15 App Router + React 19 + Tailwind CSS v4 (22 route pages, `StoreContext`, `customer-api`, `catalog`, `data`, `Header`, `Footer`, `ProductCard`, `IntroVideoGate`).
- **`admin-dashboard/`**: Next.js 15 App Router + React 19 + Tailwind CSS v4 (14 route targets including `[section]` dynamic preview pages, `AdminShell`, `api`, `admin-data`).
- **`customer-app/`**: Expo 52 + Expo Router + React Native (`app/(tabs)/*`, `app/flow/[screen].tsx`, `AppContext`, `customer-api`, `CustomerAuthSection`, `CustomerOrdersSection`, `MembershipSection`).
- **`warehouse-app/`**: Expo 52 + Expo Router + React Native (`app/index.tsx`, `app/dashboard.tsx`, `app/screen/[id].tsx`, `app/screen/membership.tsx`, `warehouse-api`).
- **`rider-app/`**: Expo 52 + Expo Router + React Native (`app/index.tsx`, `app/home.tsx`, `app/screen/[id].tsx`).
- **`design-system/` & Root**: `tokens.ts`, `sample-data.ts`, `logo.svg`, `package.json`, `scripts/dev-customer-stack.js`, `.vscode/*`, `api-test-collections/run-smoke-tests.ps1`.

## 2. Architecture & Database Summary

- **PostgreSQL + Prisma**: 15 models (`AdminUser`, `Category`, `CategoryTranslation`, `Product`, `ProductTranslation`, `ProductPrice`, `Warehouse`, `Inventory`, `InventoryMovement`, `CustomerOrder`, `OrderItem`, `MembershipTier`, `MembershipCard`, `LoyaltyWallet`, `LoyaltySettings`, `LoyaltyReward`, `LoyaltyRedemption`, `LoyaltyTransaction`, `ProductReview`, `AuditLog`) with 5 applied migrations.
- **Database Integrity**: All 5 migrations are up to date on `127.0.0.1:5432` (`yash_universal`), containing 9 active categories, 347 active products with live SAR prices and `YU-CENTRAL-ABHA` inventory, 4 membership tiers (Silver active; Gold/Platinum/Diamond inactive until configured), and 3 discount rewards.
- **No Destructive Changes**: No existing database rows or tables were dropped or deleted.

## 3. Critical & High-Severity Issues Discovered & Resolved

1. **Broken Build in `customer-app/app/(tabs)/cart.tsx`**: Missing `const { cart, lang } = useApp();` caused TypeScript compilation failure (`tsc --noEmit` failed with 6 errors). **Fixed.**
2. **Backend Production Entry Point Mismatch**: `backend/tsconfig.build.json` inherited `scripts/**/*.ts` from `tsconfig.json`, causing `nest build` to emit `dist/src/main.js` instead of `dist/main.js` while `backend/package.json` `start:prod` ran `node dist/main.js`. **Fixed.**
3. **Seeded MD5 UUIDs Rejected by `ParseUUIDPipe` / `@IsUUID()`**: Seed migrations generated deterministic `md5(...)::uuid` IDs whose version/variant nibbles are not RFC 4122 v4. Standard `ParseUUIDPipe({ version: '4' })` and `@IsUUID()` rejected valid seeded category, product, tier, and reward IDs with HTTP `400`. **Fixed** with `PgUuidPipe`, `OptionalPgUuidPipe`, `@IsPgUuid()`, and `isPgUuid()`.
4. **CORS Error Returning HTTP 500**: `backend/src/main.ts` passed `new Error(...)` to the CORS callback, producing an unhandled HTTP `500` instead of `403 Forbidden` for untrusted `Origin` headers. **Fixed** with `ForbiddenException`.
5. **Auth & Session Hardening**:
   - `AuthGuard` and `CustomerAuthGuard` now verify `HS256` explicitly and re-check active account status in PostgreSQL on protected requests.
   - `AuthController` (`login`, `logout`) and `CustomersController` (`register`, `login`, `logout`) now validate `Origin` when present and apply throttling on admin login.
   - `main.ts` disables `x-powered-by` and sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `X-Permitted-Cross-Domain-Policies`.
6. **Customer Website & Mobile App Disconnected Flows**:
   - `customer-website` `IntroVideoGate` blocked every page load with no Skip button and no session memory. **Fixed** (plays once per session, respects `prefers-reduced-motion`, adds Skip Intro).
   - `customer-website` `/search`, `/wishlist`, and `/products/[id]` still read static `PRODUCTS` instead of `/catalog/products`. **Fixed.**
   - `customer-website` `/orders` lacked verified-purchase review submission (`POST /customers/reviews`), and `/tracking` showed hardcoded static steps. **Fixed.**
   - `customer-app` `home.tsx`, `categories.tsx`, and `search.tsx` used static arrays instead of `/catalog/*`, and `cart.tsx` lacked quantity/remove controls. **Fixed.**
   - Relative `/uploads/...` product image paths did not resolve to the backend origin on `customer-website` and `customer-app`. **Fixed.**
7. **Admin Dashboard & Warehouse/Rider Honesty**:
   - `admin-dashboard` overview (`/`) and finance (`/finance`) displayed hardcoded fake numbers; `[section]` simulated fake audit confirmations. **Fixed** (overview & finance now fetch live DB metrics/orders; `[section]` and preview pages are clearly labeled as unimplemented previews with disabled mutation buttons).
   - `admin-dashboard` sidebar was not mobile-responsive. **Fixed** with a mobile drawer.
   - `warehouse-app` `09-stock-overview` now fetches live `/inventory` instead of `SAMPLE_PRODUCTS`, and `dashboard.tsx` includes real sign-out.
8. **Workspace Tooling Fixes**: `.vscode/check-postgres.ps1` checked port `5433` instead of reading `backend/.env` (`5432`); `api-test-collections/run-smoke-tests.ps1` now verifies `/api/v1/catalog/categories`, `/api/v1/catalog/products`, and `/api/v1/catalog/products/:id`.
