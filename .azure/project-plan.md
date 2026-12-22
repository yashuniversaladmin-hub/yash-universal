# YASH UNIVERSAL — Phase 2 Implementation Plan

**Status**: Planning
**Created**: 2026-12-17
**Mode**: implementation

## 1. Project Summary

Implement the complete Phase 2 UI/UX specification in the existing workspace as one connected, bilingual, prototype-first software suite:

- `customer-website/`: 21 Next.js pages
- `customer-app/`: 30 Expo/React Native customer screens
- `admin-dashboard/`: 33 Next.js admin screens
- `rider-app/`: 20 Expo/React Native rider screens
- `warehouse-app/`: 24 Expo/React Native warehouse screens
- `design-system/`: shared tokens, Arabic/English copy, sample data, assets, and behavior contracts

The implementation is frontend and sample-data driven: no live backend or persistent datastore is required. It must remain buildable with the workspace's existing commands and connected prototype state.

## 2. Requirements and Assumptions

- Arabic and English are first-class languages in every product.
- RTL/LTR changes mirror navigation, list placement, alignment, icons, progress, and form layout without changing meaning.
- SAR is the sole displayed currency; monetary values use Saudi Riyal labels, two-decimal totals, and VAT/discount/delivery breakdowns.
- Initial service areas are Abha, Khamis Mushait, and Sarat Abidah.
- Shared realistic sample data covers available, low-stock, unavailable, weighted, replacement, and expired/near-expiry scenarios.
- Authentication, role, replacement, stock, payment, refund, and audit behaviors are represented realistically with mock state and permissions.
- A live payment integration is not assumed. The payment provider handoff is modeled with redirects/callback states and a visible mock success/failure/cancelled result.
- Offline behavior is represented for mobile apps by queued actions and explicit reconnect/sync states.

## 3. Architecture and Repository Plan

Preserve the existing monorepo structure and add no replacement framework.

1. **Shared design system**
   - Extend `design-system/tokens.ts` with semantic color, typography, spacing, radius, elevation, state, and status tokens.
   - Extend `design-system/sample-data.ts` and package exports with bilingual products, categories, users, addresses, orders, inventory, riders, replacement requests, payments, and audit events.
   - Centralize Arabic/English copy and locale direction rules.

2. **Customer website**
   - Implement Next.js App Router routes as responsive customer journeys.
   - Use shared context for locale, service area, cart, wishlist, account, payment result, replacement approval, and order state.
   - Reuse typed mock data instead of one-off screen literals.

3. **Admin dashboard**
   - Implement desktop-first operational screens with responsive tablet behavior.
   - Centralize role and permission checks, audited mutations, order status transitions, replacement decisions, inventory changes, finance actions, and filtered views.

4. **Mobile apps**
   - Use Expo Router and typed shared route params.
   - Implement customer, rider, and warehouse flows with touch targets, safe areas, offline indicators, and directional mirroring.
   - Keep navigation state representative but in-memory unless an existing local persistence mechanism is added.

5. **Prototype connectivity**
   - Use URL/query state for web journeys where useful and in-memory context/storage for mobile route state.
   - A single end-to-end scenario must connect catalog → cart → checkout → payment handoff → confirmation → warehouse picking → rider assignment → delivery tracking.

## 4. Screen and Workflow Inventory

### Customer Website — 21 pages

Home, categories, product listing, search, product detail, wishlist, offers/coupons, cart, checkout, payment handoff, order confirmation, order history, live tracking, replacement approval, account, login, service locations, support, terms, privacy, and refund/cancellation policy.

Required journey: location selection → browse/search → product detail → cart → checkout → SAR breakdown → provider handoff → callback result → order confirmation/tracking → replacement decision if needed.

### Customer Mobile App — 30 screens

Onboarding, language/RTL selection, sign-in/registration, service-area selection, home, category, product listing, search, product detail, wishlist, offers, cart, address selection/add-address, checkout, payment, payment result, order confirmation, order history, order detail, live tracking, replacement approval, notifications, account, profile, saved addresses, support, FAQs, settings, and refund/cancellation.

### Admin Dashboard — 33 screens

Login, operational overview, analytics, order list, order detail, status controls, inventory, cycle counts, product/catalog management, price and promotion management, replacement queue, replacement detail, rider list, rider detail, assignment, customer list, customer detail, service zones, payments and COD settlement, refunds, reports, notifications/content, role and permission management, staff management, support tickets, audit logs, settings, integrations status, localization preview, and design-system preview.

### Rider App — 20 screens

Sign-in, availability, dashboard, assigned list, job detail, route, navigation handoff, pickup confirmation, customer address, delivery instructions, proof of delivery, replacement/refusal decision, exception reporting, earnings, payout history, notifications, history, profile, support, and offline queue.

### Warehouse App — 24 screens

Sign-in, task dashboard, picking queue, pick-list detail, barcode scan, bin navigation, item verification, quantity and weighted-item handling, stock conflict, substitution suggestion, substitution approval context, pack station, item packing, label preview, handoff, outbound queue, inbound receipt, cycle count, inventory adjustment, damaged stock, exceptions, notifications, profile/permissions, and offline queue.

## 5. Functional Rules and Cross-App Contracts

- **Stock rule:** never permit quantity above available stock. Low-stock status is warning, zero stock is unavailable, and weighted items require quantity/weight confirmation.
- **Stock substitutions:** clearly show original item, proposed substitute, unit and SAR difference, expiry/batch/bin details, stock confirmation, and consent state.
- **Replacement approval:** warehouse can suggest; customer must accept or reject where required; admin approval is mandatory for disallowed or high-value substitutions. Expiration of a pending approval must produce a retry/confirmation state.
- **Payment provider handoff:** checkout creates a mock provider session, redirects externally in concept, and returns success, failure, or cancellation. Customer data is never represented as card or provider credential capture inside the app.
- **SAR rules:** every price, subtotal, VAT, delivery fee, discount, refund, COD settlement, and balance is SAR-only and consistently rounded.
- **Privileged actions:** inventory edits, status overrides, refunds, replacement overrides, role changes, rider reassignment, and settings changes require an allowed-role state, confirmation, reason, timestamp, actor, affected entity, before/after values, and audit entry.
- **Auditing:** every privileged action and reversal is visible in admin audit logs and has a stable filterable event ID.
- **Permission states:** each app has denied, read-only, feature unavailable, and session-expired states.
- **Responsive behavior:** web desktop/tablet/mobile layouts use 12/8/4-column breakpoints; mobile apps cover narrow and tall viewport variants.

## 6. Design System & UI

**Component Library**: Fluent UI v9 for Next.js web surfaces; React Native core components and Expo Router primitives for Expo mobile apps

- Use existing YASH tokens: primary `#17365D`, action `#2563EB`, success `#16845B`, warning `#B7791F`, danger `#C43D3D`, canvas `#F7F9FC`, surface `#FFFFFF`, text `#182230/#5B6573`, and border `#D8E0EA`.
- Add the shared Noto Sans Arabic and Inter typography pairing, semantic typography scales, 8-pixel spacing rhythm, and existing 8/12/16 radius rules.
- Provide bilingual component patterns for labels, empty text, validation text, buttons, tabs, chips, badges, dialogs, drawers, tables, cards, banners, steppers, timelines, and mobile bottom sheets.
- Mirror layout and iconography in Arabic while preserving quantities, barcode, SKU, dates, and phone formats according to locale conventions.
- Include desktop, tablet, and mobile breakpoints and mobile safe-area handling.
- Product imagery may use consistent placeholders or existing assets, with Arabic/English alt text.

## 7. States and Quality Contract

Each list and mutation surface includes:

- Loading skeleton and disabled-action states
- Empty state with recovery action
- Inline validation and field error state
- Network/API mock error with retry
- Offline banner and queued-action indicator on mobile
- Session expired and permission denied states
- Success, partial success, cancellation, and timeout states

Accessibility requirements:

- Semantic headings and landmarks
- Keyboard-visible focus and logical tab order
- Color is never the only status indicator
- Minimum 44px web/mobile touch targets where applicable
- Labels, hints, and errors associated with form controls
- Dialog and sheet focus management
- Contrast-safe action and status colors
- Screen-reader bilingual labels

## 8. Implementation Plan

1. Complete and validate the shared design-system tokens, locale utilities, data types, sample fixtures, and fixture documentation.
2. Upgrade customer website shell, locale/navigation, cart, checkout, tracking, replacement, and payment-result flows.
3. Complete admin dashboard shell and role/permission model; implement operational overview, orders, inventory, replacements, riders, finance, roles, and audit screens.
4. Complete customer Expo app routes and representative 30-screen journey.
5. Complete rider Expo app routes and representative delivery lifecycle.
6. Complete warehouse Expo app routes and representative picking, packing, stock, substitution, and handoff lifecycle.
7. Add cross-app connected scenarios and resettable realistic demo state.
8. Run build/typecheck validation and responsive/RTL visual review.
9. Correct route, state, copy, accessibility, and state coverage gaps found by validation.

## 9. Testing and Acceptance

- Existing workspace validation must pass: `npm run check`.
- Customer web build and admin web build must pass.
- Customer, rider, and warehouse TypeScript checks must pass.
- Test both languages and both directions in every app.
- Test every route/flow at representative desktop, tablet, and mobile dimensions.
- Verify SAR totals and rounding on checkout, payment, refund, inventory, and COD screens.
- Verify zero, low, available, and weighted stock behavior.
- Verify replacement approval, rejection, timeout, and approval escalation.
- Verify payment success, failure, cancellation, retry, and timeout.
- Verify role denial and successful audit capture for privileged actions.
- Verify loading, empty, error, offline, permission, and session-expired states.
- Verify connected scenario: order → warehouse pick → rider assignment → proof of delivery → customer tracking.
- Verify no route, control, or sample record depends on a live API.

## 10. Risks and Mitigations

- **Screen count and route complexity:** use typed route manifests and shared page shells.
- **RTL regressions:** centralize direction utilities and test mirrored layouts rather than manual text flipping.
- **Stock and replacement inconsistency:** centralize stock and decision rules in shared fixture helpers.
- **Provider flow ambiguity:** keep a mock contract with explicit states and no fake credential collection.
- **Prototype-state divergence:** use one resettable scenario model and documented seed data across apps.
- **Mobile/native differences:** preserve routing and behavior while using platform-native components.
- **Overly dense admin screens:** use collapsible details, pagination/filtering, and responsive table alternatives.

## 11. Deliverables

- Fully connected Phase 2 UI/UX across all five products
- Shared bilingual design system and realistic sample data
- Responsive web experiences and Expo mobile experiences
- Loading, empty, error, offline, permission, and audit states
- Validated implementation with no live API dependency
- Clear resettable demonstration journey for stakeholder review

## 12. Approval Criteria

Approval requires:

- The complete requested screen inventories are represented.
- Arabic/English switching and RTL/LTR mirroring are complete.
- Shared design tokens and realistic data are reused across products.
- SAR, stock, replacement, provider handoff, and audit rules are demonstrably implemented.
- Connected prototype journeys work end to end.
- The existing workspace build/typecheck command passes.
- The implementation remains frontend/sample-data-only unless a separate backend phase is explicitly approved.
