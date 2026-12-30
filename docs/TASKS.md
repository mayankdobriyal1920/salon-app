# SalonApp — Complete Production-Ready Task List

Every task maps to requirement IDs in `REQUIREMENTS.md` and contract sections in `API_CONTRACT.md`.
**Rule:** A phase is complete only when all its tasks are `[x]` and its exit gate passes. No shortcuts for launch.

Legend: `[ ]` not started · `[x]` done · **P0** launch blocker · **P1** must-have · **P2** post-launch.

---

## Phase 0 — Repository, Tooling & Decisions (P0)

- [ ] `TASK-001` Create `salon-app` GitHub repo `mayankdobriyal1920/salon-app`, initialize `main`, protect branch (no direct force push, require PR + CI for contributors). *Refs: NFR-07.5*
- [ ] `TASK-002` Bootstrap Expo SDK (latest stable) TypeScript project: `app.json`, `package.json`, `tsconfig.json` (`strict: true`), `babel.config.js`, `metro.config.js`, `eas.json`. *Refs: NFR-07.1*
- [ ] `TASK-003` Install core deps: `expo`, `expo-router`, `react`, `react-native`, `react-native-web`, `react-dom`, `expo-secure-store`, `expo-auth-session`, `expo-web-browser`, `expo-location`, `expo-font`, `expo-splash-screen`, `expo-status-bar`, `react-native-safe-area-context`, `react-native-svg`, `expo-constants`. *Refs: NFR-01.1, FR-02.1*
- [ ] `TASK-004` Install dev/quality deps: TypeScript, ESLint (`eslint-config-expo`), Prettier, Jest + `@testing-library/react-native`, Playwright (web E2E), Sentry SDK (PII-safe). *Refs: NFR-06.2, NFR-07.2*
- [ ] `TASK-005` Configure env schema (`EXPO_PUBLIC_API_BASE_URL=https://api.salonstudio.space/api/v1`, `EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB`, `EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS`, `EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID`, `EXPO_PUBLIC_APP_URL=https://app.salonstudio.space`), `.env.example`, never commit `.env*`. *Refs: NFR-07.1*
- [ ] `TASK-006` Set up `src/theme/tokens.ts`, global styles, fonts (Inter + Noto Sans Devanagari), SafeArea provider, dark-mode disabled. *Refs: NFR-01.7, NFR-01.9, NFR-01.8*
- [ ] `TASK-007` Confirm open decisions in `SPECIFICATION.md §9` (v1 cancellation, customer category selector, web auth cookie vs token, deep links). *Refs: §9*

**Phase 0 Exit Gate:** `npm run typecheck`, `npm run lint`, `expo export --platform web` all succeed; `main` protected.

---

## Phase 1 — Backend Public API on `api.salonstudio.space` (P0)

> Implemented in the existing `salon/backend` repo (same database). Required before app integration.

- [ ] `TASK-101` Migration `056_customer_identities.sql`: `customer_identities`, `customer_sessions`, `customer_booking_idempotency` + indexes. Idempotent, reversible-safe. *Refs: §5.2, BR-06*
- [ ] `TASK-102` Config: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (if web code exchange), `CUSTOMER_JWT_SECRET` / `aud='salon-app'`, `CUSTOMER_REFRESH_TTL_DAYS`, `CORS_ORIGIN_APP=https://app.salonstudio.space`. *Refs: NFR-03.2, NFR-03.4*
- [ ] `TASK-103` `middleware/customerAuth.js`: verify customer JWT (`role='customer'`, `aud='salon-app'`), load `customer_identities`, attach `req.customer`. Harden existing `requireAuth` to reject `aud='salon-app'`. *Refs: NFR-03.2, NFR-03.3*
- [ ] `TASK-104` Google ID token verification utility (`google-auth-library` or JWKS): verify signature, `iss`, `aud`, `exp`; extract `sub`, `email`, `name`. Unit tests for invalid/expired/wrong-audience tokens. *Refs: FR-01.6, NFR-03.1*
- [ ] `TASK-105` `POST /api/v1/public/auth/google`: validate `fullName` + `phone` (India 10-digit normalization), verify token, upsert identity, issue customer access + refresh tokens. Rate limit. *Refs: FR-01, API §1*
- [ ] `TASK-106` `POST /auth/refresh`, `POST /auth/logout`, `GET /me` with session rotation/revocation. *Refs: FR-02, API §2–4*
- [ ] `TASK-107` `services/availabilityService.js`: single source of truth for salon hours, service durations, staff/resource capacity, 30-min stepping, past-slot exclusion, conflict detection. Ensure existing admin appointment form uses the same service if practical. *Refs: FR-04, BR-04, NFR-02.3*
- [ ] `TASK-108` `GET /api/v1/public/salons/nearby`: PostGIS `ST_DWithin` + `ST_Distance`, `radiusMeters` default 2000 clamp 500–10000, batched `nextAvailable`, `quickSlots`, `startingPrice`, `isOpenNow`. *Refs: FR-03, API §5*
- [ ] `TASK-109` `GET /salons/:id/services`: active services with category prices only for the requested salon. *Refs: FR-04.1, API §6*
- [ ] `TASK-110` `GET /salons/:id/slots?date=&durationMinutes=`: batched slot availability with `available` + `reason`. *Refs: FR-04, API §7*
- [ ] `TASK-111` `POST /appointments`: `Idempotency-Key`, transactional `FOR UPDATE`/advisory lock, availability recheck, `app_users` upsert by `(salon_id, phone)`, server-side price calc, `appointments` + `appointment_services` insert, `409 SLOT_UNAVAILABLE`. *Refs: FR-05, NFR-04.1–04.3*
- [ ] `TASK-112` `GET /appointments?scope=current|history|all` and `GET /appointments/:id`, strictly scoped to the customer's phone across salons. *Refs: FR-06, API §9–10*
- [ ] `TASK-113` Extend CORS allowlist with `https://app.salonstudio.space` (+ dev origins); ensure `Cache-Control: no-store` on `/api/v1/public`. *Refs: NFR-03.4, NFR-03.5*
- [ ] `TASK-114` Rate limiters on `/auth/google` and `/appointments` per IP + phone. *Refs: NFR-03.6*
- [ ] `TASK-115` Logging hygiene: mask phone numbers, add correlation IDs, no PII in error responses/logs. *Refs: NFR-03.7, NFR-06.1*
- [ ] `TASK-116` Integration tests (real test DB): Google auth, phone normalization, PostGIS radius, slots, concurrency double-booking, idempotency, customer isolation, admin-token rejection, customer-token rejection on admin routes. *Refs: NFR-04.4, NFR-03.2–03.3, NFR-07.2*
- [ ] `TASK-117` Deploy backend to `api.salonstudio.space` with migrations applied and health check green. *Refs: NFR-07.4*

**Phase 1 Exit Gate:** All integration tests pass; `curl` smoke tests against `https://api.salonstudio.space/api/v1/public/...` succeed; existing SalonStudio admin regression suite still green.

---

## Phase 2 — App Core: API Client, Auth & Navigation (P0)

- [ ] `TASK-201` Typed API client (`src/lib/api.ts`): base URL from env, `apiFetch<T>` with Bearer token, `Idempotency-Key` support, timeout, structured `ApiError`, 401 refresh-once flow, offline detection. *Refs: FR-02, NFR-04.5*
- [ ] `TASK-202` Secure token store (`src/lib/session.ts`): `expo-secure-store` native, httpOnly cookie / secure flow web; `getSession`, `setSession`, `clearSession`, `isAuthenticated`. *Refs: FR-02.1, NFR-03.2*
- [ ] `TASK-203` Google Sign-In service (`src/lib/googleAuth.ts`): Expo AuthSession for native, Google Identity Services / OAuth 2.0 code exchange for web; returns `googleIdToken`; handles cancel vs error distinctly. *Refs: FR-01.6, FR-01.7*
- [ ] `TASK-204` Validation utils (`src/lib/validation.ts`): `normalizeIndianPhone`, `validateFullName`, `validatePhone`, coordinate & date guards. Unit tested. *Refs: FR-01.3–01.5, NFR-03.8*
- [ ] `TASK-205` Auth context/store (`src/store/authStore.ts`): `customer`, `status`, `login(fullName, phone)`, `restoreSession`, `logout`; cold-start splash gate. *Refs: FR-01, FR-02*
- [ ] `TASK-206` Navigation (`expo-router`): `(auth)/login`, `(tabs)/index` (Home), `(tabs)/bookings`, `(tabs)/profile`, `salon/[id]/book`; redirect unauthenticated users to `/login`, authenticated users away from `/login`. *Refs: FR-01.7, §3*
- [ ] `TASK-207` Base UI kit (`src/components/ui/*`): `AppButton`, `Field`, `PhoneInput`, `GoogleButton`, `StatusChip`, `EmptyState`, `Skeleton`, `Toast`, `PreviewModal` (bottom sheet on phone, centred modal tablet+, Escape/backdrop close, focus restore, X icon 20 px). *Refs: NFR-01, NFR-05*
- [ ] `TASK-208` Error boundary + global toast provider + network status banner. *Refs: §8, NFR-04.5*

**Phase 2 Exit Gate:** Typecheck/lint clean; unit tests for validation + API client + session store pass; navigation guards verified.

---

## Phase 3 — Login Screen (P0)

- [ ] `TASK-301` Build `app/(auth)/login.tsx` matching `UI_UX.md §4.1`: brand header, Full name + Phone number required fields, single "Continue with Google" button, privacy note, **no manual login/signup button**. *Refs: FR-01.1–01.2, NFR-01.7*
- [ ] `TASK-302` Inline validation + accessible error messages + prefill from Google profile (editable). *Refs: FR-01.3–01.5, NFR-05.1*
- [ ] `TASK-303` Wire Google OAuth → `POST /auth/google` → store session → redirect Home; loading/disabled states; cancel preserves inputs. *Refs: FR-01.6–01.7*
- [ ] `TASK-304` Login screen responsive verification at 320 / 360 / 390 / 768 / 1440 px; fonts ≥ 14 px, no overflow, 44 px touch targets. *Refs: NFR-01.2–01.5*
- [ ] `TASK-305` Login unit + E2E tests: missing name, invalid phone, Google cancel, bad token, success. *Refs: NFR-07.2*

**Phase 3 Exit Gate:** All FR-01 acceptance criteria pass on iOS simulator, Android emulator, and web.

---

## Phase 4 — Home: Nearby Salons & Availability (P0)

- [ ] `TASK-401` Location permission flow (`expo-location`): request foreground permission, get coords, handle denied/unavailable with "Enable location" + pincode/manual fallback. *Refs: FR-03.1, FR-03.6*
- [ ] `TASK-402` Radius segmented control (2 km default · 5 km · 10 km) + location chip with change-location action. *Refs: FR-03.2, BR-01*
- [ ] `TASK-403` `GET /salons/nearby` hook with pull-to-refresh, skeleton loading, error retry, caching with stale-while-revalidate. *Refs: FR-03.3, NFR-02.4*
- [ ] `TASK-404` `SalonCard` component: logo/initial tile, name, address, distance, open badge, starting price, next available badge, horizontally scrollable quick-slot chips. *Refs: FR-03.4–03.5, NFR-01.5*
- [ ] `TASK-405` Empty state for no salons within radius + widen-radius / change-location actions. *Refs: FR-03.7, §8*
- [ ] `TASK-406` Upcoming appointment banner when a current booking exists (tap → booking preview modal). *Refs: FR-06.2, §3.2*
- [ ] `TASK-407` Home responsive verification (320–1440 px), no page overflow, readable fonts, horizontal chip scroll only. *Refs: NFR-01*
- [ ] `TASK-408` Home component + E2E tests (permission granted/denied, radius switch, empty state, chip tap navigation). *Refs: NFR-07.2*

**Phase 4 Exit Gate:** Nearby list accurate within radius; permission denial and empty states verified; quick-slot tap opens booking with slot preselected.

---

## Phase 5 — Service Selection & Booking (P0)

- [ ] `TASK-501` Salon header + `GET /salons/:id/services` hook with skeleton & error state. *Refs: FR-04.1, API §6*
- [ ] `TASK-502` `ServiceRow` multi-select with quantity, category-aware price display, live total price & total duration. *Refs: FR-04.2–04.3, BR-05*
- [ ] `TASK-503` 7-day date strip + `GET /salons/:id/slots` hook keyed by date & duration; disabled slots with "Booked" reason; next-available-day hint. *Refs: FR-04.4–04.6*
- [ ] `TASK-504` Sticky `SummaryBar` (service count · duration · price · Continue). *Refs: §4.3*
- [ ] `TASK-505` Confirmation bottom sheet / modal (phone) with full summary + "Confirm Booking"; X close icon, Escape/backdrop dismissal, scrollable body, fixed footer. *Refs: FR-05.1, NFR-01.6*
- [ ] `TASK-506` `POST /appointments` with generated `Idempotency-Key`, double-tap guard, `409 SLOT_UNAVAILABLE` slot refresh + retry copy. *Refs: FR-05.2, FR-05.5, NFR-04.3*
- [ ] `TASK-507` Success confirmation screen (booking ID, status, "View my bookings", "Back to salons"); verify booking appears in SalonStudio admin immediately. *Refs: FR-05.6, BR-07*
- [ ] `TASK-508` Booking screen responsive verification at 320–1440 px; no overlap between service names/durations/price; scrollable slot grid. *Refs: NFR-01*
- [ ] `TASK-509` Booking unit + E2E tests: no service selected, no slot, conflict handling, duplicate-tap prevention, successful booking end-to-end. *Refs: NFR-07.2*

**Phase 5 Exit Gate:** End-to-end booking from Google login to visible admin appointment passes on web + native; no double bookings.

---

## Phase 6 — My Bookings (Current + History) & Profile (P0/P1)

- [ ] `TASK-601` `GET /appointments?scope=all` hook with pull-to-refresh, skeleton, error state. *Refs: FR-06, API §9*
- [ ] `TASK-602` Segmented tabs Current/Upcoming vs History with counts; status-based classification (BR-06). *Refs: FR-06.1–06.2*
- [ ] `TASK-603` `BookingCard` with salon, date/time, services (wrapping, no overlap), duration, amount, `StatusChip`; history grouped by month, newest first. *Refs: FR-06.3–06.4, NFR-01*
- [ ] `TASK-604` `PreviewModal` on small screens for booking detail (salon address, tap-to-call phone, full services, notes, status) — never inline expanding panel. *Refs: FR-06.5, NFR-01.6*
- [ ] `TASK-605` Empty states for both tabs + offline cached view where safe. *Refs: FR-06.4, §8*
- [ ] `TASK-606` Profile screen: name, phone, Sign out (revokes session, clears store, routes to Login). *Refs: FR-07, FR-02.4*
- [ ] `TASK-607` Bookings + Profile responsive verification (320–1440 px), fonts ≥ 13 px, modal preview on small screens. *Refs: NFR-01*
- [ ] `TASK-608` Bookings E2E tests: current vs history classification, modal open/close, sign-out re-auth gate. *Refs: NFR-07.2*

**Phase 6 Exit Gate:** All FR-06 and FR-07 criteria pass; customer sees only their own data.

---

## Phase 7 — Accessibility, Performance & Hardening (P1)

- [ ] `TASK-701` Accessibility pass: labels on all inputs/buttons/chips/modal close, focus order, Escape/backdrop dismiss, focus restore, 44 px targets. *Refs: NFR-05.1–05.2*
- [ ] `TASK-702` Contrast audit against `tokens.ts` (≥ 4.5:1 body, ≥ 3:1 large/UI) using axe / manual checks. *Refs: NFR-05.3*
- [ ] `TASK-703` Reduced-motion support (`prefers-reduced-motion` / `AccessibilityInfo`). *Refs: NFR-05.4*
- [ ] `TASK-704` Performance profiling: cold start, login→Home, nearby query p95, slot query p95; optimize images/fonts/bundles. *Refs: NFR-02.1–02.5*
- [ ] `TASK-705` Sentry / error reporting with phone/PII scrubbing; correlation ID propagation from `X-Request-Id`. *Refs: NFR-06.1–06.2*
- [ ] `TASK-706` Security review: token isolation, CORS, CSP, HSTS, rate limits, input validation, no secrets in bundle or logs. *Refs: NFR-03*
- [ ] `TASK-707` Offline & flaky-network testing (airplane mode, 3G throttling, 500s, 401 mid-session). *Refs: NFR-04.5, §8*

**Phase 7 Exit Gate:** No P0/P1 a11y, perf, or security findings open.

---

## Phase 8 — CI/CD, Deployment & Launch (P0)

- [ ] `TASK-801` GitHub Actions CI: install, typecheck, lint, Jest unit tests, Expo web export, EAS build check (or build on merge to main). *Refs: NFR-07.3*
- [ ] `TASK-802` Vercel project setup: framework Preset = Expo/Next? Use **Expo static web export** (`npx expo export --platform web` → `dist/`), Output Directory `dist`, SPA fallback rewrite to `index.html`. *Refs: NFR-07.4*
- [ ] `TASK-803` Domain `app.salonstudio.space` → Vercel, DNS verified, automatic TLS certificate + HSTS. *Refs: NFR-03.5, NFR-07.4*
- [ ] `TASK-804` Security headers on Vercel (`vercel.json`): `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, restrictive `Content-Security-Policy` allowing Google identity endpoints + `api.salonstudio.space`. *Refs: NFR-03.5*
- [ ] `TASK-805` Environment variables configured in Vercel + EAS (`EXPO_PUBLIC_API_BASE_URL`, Google client IDs, Sentry DSN). *Refs: TASK-005*
- [ ] `TASK-806` Google Cloud OAuth client configuration: Authorized JavaScript origins `https://app.salonstudio.space`, redirect URIs for web + iOS + Android; OAuth consent screen + test users → production verification. *Refs: FR-01, NFR-03.1*
- [ ] `TASK-807` EAS build profiles (`development`, `preview`, `production`) for iOS and Android; successful production builds. *Refs: NFR-07.6*
- [ ] `TASK-808` Uptime + error alerting for `https://app.salonstudio.space` and `https://api.salonstudio.space/health`. *Refs: NFR-06.3–06.4*
- [ ] `TASK-809` Full QA sign-off using `TESTING_CHECKLIST.md` on 320 / 360 / 390 / 768 / 1024 / 1440 px, iOS Safari, Chrome Android, desktop browsers. *Refs: NFR-07.2*
- [ ] `TASK-810` Production launch: deploy to `app.salonstudio.space`, monitor auth & booking success rates for 48 h, roll back plan ready. *Refs: §10*

**Phase 8 Exit Gate:** Live production web app at `https://app.salonstudio.space`, healthy API, all P0/P1 tasks closed, QA signed off.

---

## Phase 9 — Post-Launch (P2, optional)

- [ ] `TASK-901` In-app cancellation / reschedule of upcoming bookings.
- [ ] `TASK-902` Customer category (women/men/child) selector + staff preference.
- [ ] `TASK-903` Push notifications for booking confirmation/reminders (FCM/APNs).
- [ ] `TASK-904` App Store / Play Store submission via EAS Submit.
- [ ] `TASK-905` Saved salons, Google Maps directions, reviews (only if product scope expands — requires spec revision).

---

## Task Dependency Summary

```
Phase 0 (repo/tooling/tokens)
   └── Phase 1 (backend public API on api.salonstudio.space)
          └── Phase 2 (API client, auth, nav, UI kit)
                 ├── Phase 3 (Login)
                 ├── Phase 4 (Home)
                 │      └── Phase 5 (Booking)
                 └── Phase 6 (Bookings + Profile)
                        └── Phase 7 (A11y/Perf/Security)
                               └── Phase 8 (CI/CD + Vercel launch)
```

## Production-Ready Checklist (single view)

- [ ] Google-only login with required name + phone, no manual auth
- [ ] Server-side Google token verification + customer-scoped JWT isolation
- [ ] PostGIS 2 km nearby salons with live availability
- [ ] Service selection + conflict-free idempotent booking in same DB
- [ ] Current + history bookings with modal preview on small screens
- [ ] Tokens match SalonStudio admin; 14 px min body; 44 px touch targets; no overflow
- [ ] Integration + E2E tests green; tenant isolation verified
- [ ] HTTPS/HSTS/CSP/CORS/rate limits/PII hygiene verified
- [ ] Live at `https://app.salonstudio.space` with monitoring & alerts
