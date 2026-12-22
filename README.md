# YASH UNIVERSAL — Phase 2 Connected Software Suite

This workspace contains all five connected Yash Universal products built according to the **Phase 2 – UI/UX Design Specification**, organized into separate software folders with a shared design system.

## Folder Structure

| Folder | Product | Tech Stack | Screens / Pages |
| :--- | :--- | :--- | :--- |
| `design-system/` | Shared Design Tokens, Bilingual Dictionary, Assets & Handoff | TypeScript / CSS / SVG | Tokens, AR/EN i18n, Sample Data |
| `customer-website/` | Customer Website | Next.js (App Router) + TypeScript + Tailwind CSS | 22 Pages |
| `admin-dashboard/` | Admin Dashboard | Next.js (App Router) + TypeScript + Tailwind CSS | 33 Screens |
| `customer-app/` | Customer Mobile App | React Native (Expo + Expo Router) + TypeScript | 31 Screens |
| `rider-app/` | Rider Mobile App | React Native (Expo + Expo Router) + TypeScript | 20 Screens |
| `warehouse-app/` | Warehouse Mobile App | React Native (Expo + Expo Router) + TypeScript | 24 Screens |
| `backend/` | Product & Inventory API | NestJS + TypeScript + PostgreSQL + Prisma | Catalog, categories, pricing, VAT, inventory, auth & audit |

## Membership & Rewards

The customer website and Expo app use the NestJS customer API for registration,
digital membership cards and Code 128 barcodes, points balances/history,
eligible rewards, masked leaderboard, and verified-purchase reviews. Orders
reserve backend inventory and earn points only after both delivery and payment
confirmation. The admin Membership & Rewards screen manages members, barcode
lookup, tiers, earning rules, rewards, redemption fulfilment, and the points
ledger with server-side role checks and audit reasons.

Initial editable defaults are SAR 10 = 1 point, one point per eligible review,
and discount rewards of 100 points = SAR 5, 500 = SAR 30, and 1,000 = SAR 75.
Only Silver is seeded active; the Gold, Platinum, and Diamond thresholds are
left for an administrator to configure. SMS/OTP, online payment processing,
and live rider tracking are not connected; newly placed orders remain unpaid
until an authorized administrator records payment confirmation.

## Shared Design System Tokens
- **Primary**: `#17365D` (Deep Navy)
- **Action**: `#2563EB` (Blue)
- **Success**: `#16845B` (Green)
- **Warning**: `#B7791F` (Amber)
- **Danger**: `#C43D3D` (Red)
- **Canvas / Surface**: `#F7F9FC` / `#FFFFFF`
- **Text**: `#182230` (Primary), `#5B6573` (Secondary)
- **Border**: `#D8E0EA`
- **Typography**: `Noto Sans Arabic` + `Inter`
- **Languages**: Arabic + English with full RTL / LTR mirroring
- **Currency**: `SAR` (Saudi Riyal)
- **Initial Service Areas**: Abha, Khamis Mushait, Sarat Abidah

## Install and Run from the Workspace Root

Run these commands from the `yash-universal` folder. In the VS Code integrated
terminal, reopen the terminal after opening the workspace so its configured
Command Prompt profile takes effect. If using PowerShell outside VS Code, use
`npm.cmd` instead of `npm` to avoid the Windows script execution-policy error.

```powershell
npm.cmd run install:all
npm.cmd run dev                 # Customer website at :3001 and API at :3003
npm.cmd run dev:website         # Customer website only
npm.cmd run dev:admin            # Admin dashboard at http://localhost:3002
npm.cmd run start:backend        # NestJS API at http://localhost:3003
```

Before `npm.cmd run dev`, configure `backend/.env`, start PostgreSQL with
`docker compose -f backend/docker-compose.yml up -d`, and apply migrations
using the setup steps in [backend/README.md](./backend/README.md). The combined
dev command starts both the customer website and API; `dev:website` remains
available when only the frontend is needed. Set `CUSTOMER_ORIGIN` and
`ADMIN_ORIGIN` to the exact local web origins when they differ from the
configured defaults.
The admin Products, Categories, Inventory and Warehouse screens use the API;
administrator accounts are provisioned through the documented bootstrap
command, not demo credentials.
Copy the `.env.example` files for the customer website, customer app, and
warehouse app to their respective `.env.local` files. For Expo devices, set
`EXPO_PUBLIC_API_URL` to the development machine's reachable LAN address rather
than `localhost`. Warehouse staff sign in with provisioned admin credentials;
warehouse managers can use the barcode lookup without access to member points
history.

For the Expo apps, start the relevant app and select a device or web target in
Expo:

```powershell
npm.cmd run start:customer-app
npm.cmd run start:rider-app
npm.cmd run start:warehouse-app
```

To launch all three mobile apps directly in a browser, run each command in a
separate terminal:

```powershell
npm.cmd --prefix customer-app run web -- --port 3101
npm.cmd --prefix rider-app run web -- --port 3102
npm.cmd --prefix warehouse-app run web -- --port 3103
```

## Validate

```powershell
npm.cmd run check
```

This builds both web apps and type-checks all three mobile apps. VS Code
debugger configurations for the web apps are available in `.vscode/launch.json`.
