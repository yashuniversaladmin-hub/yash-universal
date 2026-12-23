# FINAL TEST REPORT — YASH UNIVERSAL

**Report Date:** 2026-12-23

## 1. Workspace Build, Typecheck & Unit Tests

Executed via `npm.cmd run check` and `npm.cmd run build:backend`:

| Target | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| Customer Website | `npm --prefix customer-website run build` | **PASS** | Next.js 15.2.4 production build, 24 routes generated, typecheck + lint clean |
| Admin Dashboard | `npm --prefix admin-dashboard run build` | **PASS** | Next.js 15.2.4 production build, 14 routes generated, typecheck + lint clean |
| Customer Mobile App | `npm --prefix customer-app run typecheck` | **PASS** | `tsc --noEmit` exited with code `0` |
| Rider Mobile App | `npm --prefix rider-app run typecheck` | **PASS** | `tsc --noEmit` exited with code `0` |
| Warehouse Mobile App | `npm --prefix warehouse-app run typecheck` | **PASS** | `tsc --noEmit` exited with code `0` |
| Backend Typecheck | `npm --prefix backend run typecheck` | **PASS** | `tsc --noEmit` exited with code `0` |
| Backend Build | `npm --prefix backend run build` | **PASS** | `nest build` exited with code `0`; `backend/dist/main.js` verified present |
| Backend Unit Tests | `npm --prefix backend test` | **PASS** | **7 suites passed, 16 tests passed** (`uuid.validation`, `origin.validation`, `products.service`, `products.dto`, `inventory.service`, `translations.validation`, `membership.points`) |

## 2. Database & Migration Verification

- **PostgreSQL Connectivity** (`.vscode/check-postgres.ps1`): **PASS** (`127.0.0.1:5432` reachable).
- **Prisma Schema Validation** (`npx prisma validate`): **PASS**.
- **Prisma Migration Status** (`npx prisma migrate status`): **PASS** (`5 migrations found`, `Database schema is up to date!`).

## 3. Live API Runtime & Security Smoke Tests

Started compiled `backend/dist/main.js` on port `3013` against PostgreSQL `127.0.0.1:5432` and executed `api-test-collections/run-smoke-tests.ps1` plus HTTP security/validation checks:

- `GET /api/v1/health` -> **200** (`status=ok`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-Powered-By` removed) — **PASS**
- `GET /api/v1/catalog/categories` -> **200** (`9` active categories) — **PASS**
- `GET /api/v1/catalog/products` -> **200** (`347` active products) — **PASS**
- `GET /api/v1/catalog/products/7a3eea82-4ef6-022a-b3a6-f21cb468a743` -> **200** — **PASS**
- `GET /api/v1/catalog/products/58c154a9-ee84-b59c-5864-e5d799f90a5b` (seeded `YU-DRY-101` MD5 UUID) -> **200** — **PASS**
- `GET /api/v1/catalog/products?categoryId=7c3541d1-8d1b-f08e-3b81-04bcde4f4efd` (seeded `dairy-eggs` MD5 UUID) -> **200** — **PASS**
- `GET /api/v1/catalog/products/not-a-uuid` -> **400 Bad Request** — **PASS**
- `GET /api/docs` -> **200** — **PASS**
- Unauthenticated `GET /api/v1/products`, `/admin/orders`, `/audit-logs`, `/customers/auth/me` -> **401 Unauthorized** — **PASS**
- Cross-origin `POST /api/v1/customers/auth/login` with `Origin: https://evil.example` -> **403 Forbidden** — **PASS**
- Cross-origin `POST /api/v1/auth/login` with `Origin: https://evil.example` -> **403 Forbidden** — **PASS**

## 4. Production Web Server Route Verification

Started `next start` for both `customer-website` (port `3011`) and `admin-dashboard` (port `3012`) and verified HTTP `200` SSR responses across all main routes (`/`, `/categories`, `/products`, `/products/[id]`, `/membership`, `/cart`, `/checkout`, `/payment`, `/login`, `/orders`, `/tracking`, `/wishlist`, `/search`, `/replacement`, `/support`, and admin `/login`, `/`, `/products`, `/categories`, `/inventory`, `/warehouse`, `/orders`, `/memberships`, `/finance`, `/riders`, `/audit`, `/analytics`).

## 5. Dependency Vulnerability Audits (`npm audit --omit=dev`)

- **`backend`**: **0 vulnerabilities** (`found 0 vulnerabilities`).
- **`customer-website` & `admin-dashboard`**: **3 vulnerabilities (2 high, 1 critical)** in `next@15.2.4` / `postcss` / `sharp` (requires major/minor Next.js upgrade to `15.5.31` via `npm audit fix --force`).
- **`customer-app`, `rider-app`, `warehouse-app`**: **28 vulnerabilities (17 moderate, 10 high, 1 critical)** in Expo SDK 52 transitive dependencies (`@xmldom/xmldom`, `decode-uri-component`, `tar`, `glob`, `uuid`, etc.; full remediation requires Expo SDK upgrade).

## 6. Not Executed in This Environment

- Interactive browser/device E2E testing of Expo native/web UIs (`customer-app`, `rider-app`, `warehouse-app`) was not run; those apps were verified via TypeScript compilation (`tsc --noEmit`).
- Live authenticated end-to-end checkout/admin mutation tests requiring newly created/mutated database rows were not run in order to keep existing database state untouched.
