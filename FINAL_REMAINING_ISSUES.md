# FINAL REMAINING ISSUES — YASH UNIVERSAL

The following items require external provider credentials, new backend modules, or deliberate dependency upgrades beyond safe in-place repair:

## 1. Unimplemented External & Operational Integrations

1. **Online Payment Gateway & Apple Pay**: `OrderPaymentMethod` supports `COD`, `ONLINE`, and `APPLE_PAY` in the schema, but only `COD` is enabled. `ONLINE` and `APPLE_PAY` require merchant credentials, checkout session creation, and signed webhook verification.
2. **SMS / OTP Verification**: Customer OTP (`CA-05`) and rider delivery OTP (`RA-13`) are not connected to an SMS/OTP provider. Customers authenticate with email/phone + password.
3. **Rider Backend & Live Fleet Tracking**: `rider-app` and admin `/riders` & `/live-delivery` are specification previews. There are currently no rider auth, job assignment, GPS telemetry, proof-of-delivery, or COD handover reconciliation APIs in `backend/`.
4. **Warehouse Fulfilment Mutation APIs**: `warehouse-app` `09-stock-overview` and `membership` barcode lookup are connected to live APIs, while picking, packing, QC, goods receiving, POs, and batch/expiry (FEFO) screens remain specification previews.
5. **Unconnected Admin Specification Modules (`AD-03`, `AD-06`, `AD-09`, `AD-10`, `AD-13`–`AD-18`, `AD-20`, `AD-21`, `AD-23`–`AD-31`, `AD-33`)**: Rendered by `admin-dashboard/src/app/[section]/page.tsx` with clear preview notices and disabled mutation buttons until their backend modules are built.
6. **Customer Support Ticketing & Live Replacement Workflow**: `/support` and `/replacement` (and `CA-19`) are clearly marked UI previews without backend persistence.
7. **Durable Media Storage**: Uploaded product images are stored locally under `backend/uploads/` (`UPLOADS_DIR`). Production deployment should migrate to durable object storage/CDN.

## 2. Dependency Upgrades (Deferred to Avoid Breaking Changes)

- **`customer-website` & `admin-dashboard`**: `next@15.2.4` reports 3 advisories (1 critical, 2 high) resolved by upgrading to `next@15.5.31`.
- **Expo Mobile Apps (`customer-app`, `rider-app`, `warehouse-app`)**: Expo SDK 52 transitive dependencies report 28 advisories (1 critical, 10 high, 17 moderate) resolved by upgrading the Expo SDK.

## 3. Pre-Production Data & Environment Checklist

- Replace demo/generated catalog items (`DEMO-*` SKUs and `ALF-*` marketplace samples) with verified supplier SKUs, barcodes, prices, and stock before launch.
- Rotate `AUTH_JWT_SECRET`, database passwords, and `ADMIN_BOOTSTRAP_*` values in `backend/.env` before production deployment, and set `NODE_ENV=production` and `COOKIE_SECURE=true` behind HTTPS.
- Configure `EXPO_PUBLIC_API_URL` to a reachable LAN or HTTPS URL when running Expo apps on physical devices.
