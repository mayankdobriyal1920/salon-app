# SalonApp — Requirements & Acceptance Criteria (v1)

Requirement IDs are used in `TASKS.md` and `TESTING_CHECKLIST.md`.
**Priority:** P0 = launch blocker, P1 = must-have for v1, P2 = nice-to-have.

---

## 1. Functional Requirements

### FR-01 — Google-only login form (P0)
- **FR-01.1** Screen contains exactly two inputs: **Full name** (required) and **Phone number** (required).
- **FR-01.2** Screen contains exactly one action: **"Continue with Google"**. There is **no** email/password login, no manual signup button, no OTP button, no "Forgot password" link.
- **FR-01.3** Full name pre-fills from Google profile when available, remains editable, max 120 chars, must be non-empty after trim.
- **FR-01.4** Phone accepts Indian mobile numbers; normalizes `+91`, spaces, dashes, parentheses to a 10-digit number starting 6–9; shows inline error otherwise.
- **FR-01.5** Inline validation runs before opening Google OAuth; errors are announced accessibly.
- **FR-01.6** Google ID token is verified **server-side**; client never asserts identity.
- **FR-01.7** On success, issues customer-scoped auth token and routes to Home. On cancel, returns to the form with values preserved.
- **Acceptance:** Cannot reach any authenticated screen without completing FR-01; no manual auth affordance exists anywhere in the app.

### FR-02 — Session management (P0)
- **FR-02.1** Token stored securely (SecureStore native / httpOnly cookie or secure flow on web).
- **FR-02.2** App restores session on cold start without asking for login again until expiry.
- **FR-02.3** Expired/invalid token clears local session and returns to Login with a friendly message.
- **FR-02.4** Profile → Sign out revokes server session and clears local state.
- **Acceptance:** Reload/cold-start persists login; sign-out immediately requires Google login again; revoked token cannot call APIs.

### FR-03 — Nearby salons (P0)
- **FR-03.1** On first Home load, request location permission; use device lat/lng.
- **FR-03.2** Default radius **2 km** (`2000 m`); user can switch to 5 km / 10 km.
- **FR-03.3** Return salons with valid `latitude/longitude` within radius, sorted by distance ascending, then next available slot ascending.
- **FR-03.4** Each salon card shows: name, address, distance, logo/photo or coloured initial, open/closed status, next available slot, starting price.
- **FR-03.5** Horizontal scrollable strip of available time chips per salon; tapping a chip opens booking with that slot preselected.
- **FR-03.6** Denied location → explanation + "Enable location" and pincode/manual location fallback.
- **FR-03.7** No salons within 2 km → empty state with widen-radius and change-location actions.
- **Acceptance:** Only salons ≤ selected radius appear; distance is accurate (Haversine/PostGIS); permission denial never crashes or blocks the screen.

### FR-04 — Services & availability (P0)
- **FR-04.1** Salon booking screen lists only `is_active = true` services of that salon.
- **FR-04.2** Each service row shows name, duration, price (women/men/child category-aware), optional description.
- **FR-04.3** Customer can select multiple services; total price and total duration update live.
- **FR-04.4** Date strip covers today + next 6 days; past dates disabled.
- **FR-04.5** Time slots computed for the selected total duration, respecting salon hours, existing appointments (`confirmed`, `waiting`, `completed`), staff & resource capacity, and 30-minute stepping.
- **FR-04.6** Already-booked or past slots are disabled with reason; if no slots on a date, show empty state and highlight the next date with availability.
- **Acceptance:** No overlapping booking can be created; disabled slots cannot be tapped; totals match backend calculation.

### FR-05 — Create appointment (P0)
- **FR-05.1** Confirmation UI (modal/bottom sheet on small screens) displays salon, services, date, start–end time, duration, total amount, customer name & phone.
- **FR-05.2** "Confirm Booking" sends an idempotent `POST /appointments` with `Idempotency-Key`.
- **FR-05.3** Created appointment uses the existing `app_users` row for `(salon_id, phone)` — creating one if needed — so it appears in the SalonStudio admin calendar and list immediately.
- **FR-05.4** `appointment_services` snapshots each selected service name, price and quantity.
- **FR-05.5** `409 SLOT_UNAVAILABLE` refreshes slots, closes/keeps confirm sheet appropriately, and shows a clear retry message.
- **FR-05.6** Success shows confirmation with booking ID, status `Confirmed`, and actions "View my bookings" / "Back to salons".
- **Acceptance:** A booking made in the app is visible in SalonStudio admin `/appointments` and `/appointments/list` for the same salon; double-tap does not create duplicates.

### FR-06 — My bookings: current + history (P0)
- **FR-06.1** Bookings tab has two sections/tabs: **Current / Upcoming** (`confirmed`, `waiting`) and **History** (`completed`, `cancelled`, `no-show`).
- **FR-06.2** Current section shows the next upcoming appointment prominently (also as a banner on Home).
- **FR-06.3** Booking card shows salon name, date, time, services, duration, amount, status chip.
- **FR-06.4** History sorted newest first, grouped by month, with pull-to-refresh and empty state.
- **FR-06.5** Tapping a booking opens a **modal / bottom-sheet preview** on small screens with full details (salon address, phone, services, notes, status). Never an inline expanding panel that breaks layout.
- **FR-06.6** Bookings are strictly scoped to the logged-in customer identity (by phone), never another customer's data.
- **Acceptance:** Customer sees exactly their own current and past appointments; status chips match SalonStudio colours and labels.

### FR-07 — Profile (P1)
- **FR-07.1** Shows full name and phone from login.
- **FR-07.2** Sign out action (FR-02.4).
- **FR-07.3** No other editable fields in v1.

---

## 2. Non-Functional Requirements

### NFR-01 — UI / Responsiveness (P0)
- **NFR-01.1** React Native (Expo) + `react-native-web`; single codebase for iOS, Android, Web.
- **NFR-01.2** Fully usable from **320 px** width upward with no horizontal page overflow.
- **NFR-01.3** Body font ≥ 14 px, secondary ≥ 13 px; no tiny text to force fit.
- **NFR-01.4** All touch targets ≥ 44 × 44 px.
- **NFR-01.5** Scroll inside data lists / chip rows where content exceeds width; never shrink fonts to force a fit.
- **NFR-01.6** Detail preview uses modal/bottom sheet on small screens.
- **NFR-01.7** Visual tokens exactly match `salon/frontend/src/styles/_variables.scss` (§5 of `SPECIFICATION.md`).
- **NFR-01.8** Supports light mode; dark mode out of scope for v1.
- **NFR-01.9** Supports English + Devanagari text rendering (Inter + Noto Sans Devanagari).

### NFR-02 — Performance (P1)
- **NFR-02.1** Login → Home interactive in ≤ 3 s on 4G; API p95 ≤ 800 ms for nearby/slots.
- **NFR-02.2** Nearby salons query uses PostGIS GiST index (`ST_DWithin`) with `LIMIT` and lat/lng bounding box.
- **NFR-02.3** Slots query avoids N+1; single batch availability computation per salon/day.
- **NFR-02.4** List virtualization for > 50 items; skeleton loaders and optimistic chip feedback.
- **NFR-02.5** Web bundle split; images lazy-loaded with placeholders; no full-size uploads.

### NFR-03 — Security & Privacy (P0)
- **NFR-03.1** Google ID token verified server-side using Google JWKS with `aud` and `iss` checks.
- **NFR-03.2** Customer JWT carries `role='customer'`, `aud='salon-app'`; rejected by all SalonStudio admin middleware.
- **NFR-03.3** Admin JWT rejected by all `/public/*` customer endpoints.
- **NFR-03.4** CORS restricted to `https://app.salonstudio.space` (+ localhost dev).
- **NFR-03.5** All traffic HTTPS; HSTS on both domains; `Cache-Control: no-store` on authenticated responses.
- **NFR-03.6** Rate limiting on Google auth and booking creation.
- **NFR-03.7** Phone numbers masked in logs; no PII in error reports or analytics.
- **NFR-03.8** SQL parameterised; all inputs validated/canonicalised server-side.

### NFR-04 — Reliability & Data Integrity (P0)
- **NFR-04.1** Booking creation is transactional: customer upsert + appointment + appointment_services commit atomically.
- **NFR-04.2** Row-level locking (`SELECT ... FOR UPDATE` on salon/day or slot) prevents double booking under concurrency.
- **NFR-04.3** Idempotency key prevents duplicate bookings on network retry.
- **NFR-04.4** Tenant isolation: customer cannot read or book against data of a salon outside their scope or another customer's bookings.
- **NFR-04.5** Graceful offline handling and retry on transient 5xx.

### NFR-05 — Accessibility (P1)
- **NFR-05.1** Screen-reader labels on all inputs, buttons, status chips and modal close buttons.
- **NFR-05.2** Focus order and Escape/backdrop dismissal on modals; focus returns to trigger.
- **NFR-05.3** Contrast ≥ 4.5:1 for body text, ≥ 3:1 for large text and UI borders (matching admin's darkened semantic text tokens).
- **NFR-05.4** Respect `prefers-reduced-motion`.

### NFR-06 — Observability & Operations (P1)
- **NFR-06.1** Structured request logs with correlation IDs (no PII).
- **NFR-06.2** Error tracking (Sentry or equivalent) with PII scrubbing for web + native.
- **NFR-06.3** Uptime/health checks for `api.salonstudio.space/health` and `https://app.salonstudio.space`.
- **NFR-06.4** Alerts on 5xx rate > 1%, Google auth failure spike, and booking failure spike.

### NFR-07 — Build, Test & Deploy (P0)
- **NFR-07.1** TypeScript strict mode; ESLint + Prettier; no committing secrets.
- **NFR-07.2** Automated tests: unit (validation, token/phone utils, availability formatting), integration (all public endpoints with real test DB), E2E (login → nearby → book → history).
- **NFR-07.3** CI runs typecheck, lint, unit + integration tests on every PR.
- **NFR-07.4** Vercel deployment for `https://app.salonstudio.space` via Expo web static export (`dist/`), with SPA fallback and security headers.
- **NFR-07.5** Separate GitHub repo `mayankdobriyal1920/salon-app`, branch `main` protected.
- **NFR-07.6** EAS build profiles for iOS/Android production and preview.

---

## 3. Business Rules

| ID | Rule |
|----|------|
| BR-01 | Default discovery radius = 2 km; selectable 2 / 5 / 10 km; max 10 km. |
| BR-02 | Only salons with configured `latitude`, `longitude`, and `location` appear in nearby results. |
| BR-03 | Only active services (`is_active = true`) and `show_online_booking` offerings are bookable. |
| BR-04 | Availability excludes `cancelled` and `no-show` appointments; includes `confirmed`, `waiting`, `completed`. |
| BR-05 | Booking total = sum of selected service prices for the customer category × quantity, computed server-side (client total is display-only). |
| BR-06 | A phone number maps to one `app_users` row per salon; Google identity maps to phone by `google_sub`. |
| BR-07 | Appointments created here are indistinguishable from admin-created appointments in SalonStudio. |
| BR-08 | No payment is collected in v1; amount is recorded-only on the appointment. |
