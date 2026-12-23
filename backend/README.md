# Yash Universal Product Management API

NestJS + TypeScript API backed by PostgreSQL and Prisma. The module provides
catalog/category CRUD, bilingual English/Arabic content, unique SKU/barcode,
SAR pricing history, VAT classification, image upload, warehouse inventory,
role-based access, and immutable audit records.

## Local setup

Requirements: Node.js 20+, npm, Docker Desktop (or a reachable PostgreSQL 15+).
Run the following commands from the `backend/` directory.

```powershell
Copy-Item .env.example .env
docker compose up -d postgres
npm.cmd install
npm.cmd run prisma:generate
npm.cmd run prisma:deploy
```

Set `AUTH_JWT_SECRET` in `.env` to a random secret of at least 32 characters.
Do not use the example secret outside local development. Create the first
administrator using environment variables (never add credentials to source):
Set `COOKIE_SECURE=true` when serving the API over HTTPS.

```powershell
$env:ADMIN_BOOTSTRAP_EMAIL = "admin@example.com"
$env:ADMIN_BOOTSTRAP_PASSWORD = "use-a-unique-password-of-12-or-more-characters"
$env:ADMIN_BOOTSTRAP_NAME = "Yash Admin"
npm.cmd run create:admin
```

Start the API with `npm.cmd run start:dev`; it listens on port `3003`.
Interactive API reference is available at `http://localhost:3003/api/docs`.
The admin app defaults to `http://localhost:3003/api/v1`; set
`NEXT_PUBLIC_API_URL` in its environment to override it. `ADMIN_ORIGIN` must
include the admin app origin. Set `CUSTOMER_ORIGIN` to the comma-separated
customer website and Expo web origins.

## Product and stock safety

- Product creation is one serializable database transaction: category check,
  unique SKU/barcode, both translations, initial SAR price, optional opening
  inventory, movement record, and audit record either all commit or all roll
  back.
- New products start inactive. Activation requires an active category and
  current price. Deletion is an audited deactivation, preserving history.
- Standard VAT is fixed at 15%; zero-rated and exempt products store 0%.
- Price changes close the prior price period and create a new SAR price in one
  transaction. Price history is retained.
- Stock changes require a signed integer delta and a reason; the on-hand count
  cannot go negative or below reserved plus damaged units. Concurrent stock
  changes that conflict are rejected for a fresh retry.
- Images are limited to 5 MB and accepted only when JPEG, PNG or WebP magic
  bytes match. Files are stored under `UPLOADS_DIR` using generated names.
  Configure durable private/object storage and a CDN before production use.

## Authorization

All catalog, category, warehouse and inventory reads require an authenticated
session. Login sets an HTTP-only, SameSite=Lax cookie. Admin CORS credentials are restricted to
`ADMIN_ORIGIN`; customer web origins must be listed in `CUSTOMER_ORIGIN`.

| Role | Permissions |
| --- | --- |
| `SUPER_ADMIN` | All product, inventory, membership configuration, manual point adjustment, and audit operations |
| `CATALOG_MANAGER` | Product/category management, membership search/card status/reissue, reward fulfilment and reports |
| `WAREHOUSE_MANAGER` | Inventory and order fulfilment; limited membership barcode lookup |
| `VIEWER` | Read-only catalog, category, warehouse and inventory access |

Customer accounts use email/phone plus password; registration creates a digital
Silver card and points wallet in the same transaction. Customer cookies are
HTTP-only, and Expo native clients use bearer tokens stored in secure storage.
No SMS/OTP or payment gateway is connected. Order payment remains pending until
an authorized administrator records payment confirmation.

Membership policy is stored in the database and editable by Super Admin:
SAR 10 = 1 point, one point for an eligible verified-purchase review, and
discount examples of 100 points = SAR 5, 500 = SAR 30, and 1,000 = SAR 75.
Silver is the only tier seeded active; Gold, Platinum, and Diamond thresholds
must be configured before activation.

## API summary

- `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`
- `GET|POST /api/v1/products`, `GET|PATCH|DELETE /api/v1/products/:id`
- `PATCH /api/v1/products/:id/price`, `PATCH /api/v1/products/:id/activation`
- `POST /api/v1/products/:id/image` (`multipart/form-data`, field `image`)
- `GET|POST /api/v1/categories`, `GET|PATCH|DELETE /api/v1/categories/:id`
- `PATCH /api/v1/categories/:id/activation`
- `GET|POST /api/v1/warehouses`
- `GET /api/v1/inventory`, `GET /api/v1/inventory/movements`,
  `POST /api/v1/inventory/adjustments`
- `GET /api/v1/audit-logs` (Super Admin only)
- `POST /api/v1/customers/auth/register`, `POST /api/v1/customers/auth/login`,
  `GET /api/v1/customers/auth/me`
- `GET /api/v1/membership/me`, `GET /api/v1/membership/me/barcode.svg`,
  `GET /api/v1/membership/me/barcode.png`, `GET /api/v1/membership/tiers`
- `GET /api/v1/loyalty/balance|history|rewards|leaderboard|settings`,
  `POST /api/v1/loyalty/redeem`,
  `POST /api/v1/loyalty/redemptions/:id/cancel`
- `POST /api/v1/orders`, `GET /api/v1/orders`,
  `POST /api/v1/orders/:id/cancel`; authorized order status changes are under
  `/api/v1/admin/orders`.
- Verified purchase reviews: `POST /api/v1/customers/reviews`
- Admin membership operations: `/api/v1/admin/memberships`,
  `/api/v1/admin/membership-tiers`, and `/api/v1/admin/loyalty/*`

Use the Swagger UI for request/response schemas and examples.

## Checks

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

The tests cover required bilingual data, inventory invariants, and points
calculation. Integration checks against a real PostgreSQL database should be
run after starting the local database and applying migrations.

The catalog migrations seed the existing Yash Universal assortment and the
four Alfalak marketplace sample products for the customer and warehouse
catalogs. The demo catalog migration fills the nine storefront categories to
the displayed sample counts with generated demo names, SAR prices, and stock.
These generated values are illustrative only and must be replaced with
verified catalog data before launch. The source did not include supplier
barcodes, batch/expiry data, or bin locations for the four Alfalak sample
items; generated internal lookup codes are used instead of claiming supplier
barcodes. Confirm these operational details before live receiving or
fulfillment.
