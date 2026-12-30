# SalonApp — Master Product Specification (v1)

**Status:** Draft for implementation · **Last updated:** 2026-12-30
**Product name:** SalonApp (customer-facing companion to SalonStudio / SalonStudio)
**Repository:** `https://github.com/mayankdobriyal1920/salon-app.git`
**Web URL:** `https://app.salonstudio.space`
**API base:** `https://api.salonstudio.space/api/v1`
**Platform:** React Native (Expo) → iOS, Android, and Web (Vercel static export)
**Database:** Same PostgreSQL instance as the SalonStudio backend (`salons`, `app_users`, `appointments`, `appointment_services`, `services`, `staff`, `resources`)

---

## 1. Vision & Scope

Give a walk-in/nearby customer the fastest possible path to book a salon appointment: **Google sign-in with name + phone → see salons within ~2 km with live availability → pick services and a time → book → view current and past appointments.**

### 1.1 In scope (v1 — only these)

1. **Google-only login** with a required Full name and required Phone number.
2. **Nearby salons** within ~2 km of the user's location, showing available time slots.
3. **Book an appointment**: select one or more services from a salon and an available time slot.
4. **My appointments**: current/upcoming appointment and older visit history.

### 1.2 Out of scope (v1 — explicitly excluded)

- Email/password login, OTP login, manual signup/sign-up button, "Forgot password".
- Payments, wallets, refunds, GST invoices (billing stays record-only in the management app).
- Loyalty points, packages, offers, reviews, ratings, chat, notifications beyond booking confirmation.
- Staff selection, chair/resource selection (backend assigns or salon default; may be added in v2).
- Cancellation/reschedule UI (v1 shows status; backend-managed cancellation is visible but not initiated in-app — see §9 open decisions).
- Multi-salon chaining in a single booking, cart across salons, or saved favourites.
- Owner/staff management features (those remain in the SalonStudio web admin).

### 1.3 Non-negotiable constraints

| Constraint | Reason |
|-----------|--------|
| **No manual login or signup button anywhere** | Explicit product decision: Google is the only identity provider. |
| **Full name and Phone number are required even for Google login** | Google ID token does not reliably provide a verified phone; phone is the customer identity key in `app_users (salon_id, phone)`. |
| **Same database, no parallel customer table** | Bookings must appear immediately in the SalonStudio admin calendar/list views. |
| **UI matches SalonStudio visual language** | Same purple palette, radii, typography (Inter + Noto Sans Devanagari), spacing, status chips, card style. |
| **Readable fonts and full mobile fit** | Minimum 14 px body; no horizontal page overflow; tables/lists scroll where needed; modal for detail preview on small screens. |

---

## 2. Users & Identity Model

### 2.1 End user (customer)

A customer is identified by **phone number**, consistent with SalonStudio's existing `app_users` table (`UNIQUE (salon_id, phone)`). A customer may visit multiple salons; each salon gets its own `app_users` row for the same phone.

### 2.2 Google login flow (single screen)

```
[ Full name * ]  (prefilled from Google `name` when available, editable & required)
[ Phone number * ] (required; 10-digit Indian mobile, +91 normalization)
[ Continue with Google ]  ← the ONLY button on the screen
```

Behaviour:
1. User taps **Continue with Google**.
2. Client validates `fullName` (1–120 chars) and `phone` (Indian mobile, 10 digits after stripping `+91`/spaces/dashes) **before** invoking Google sign-in, showing inline errors.
3. Google OAuth / OAuth ID-token flow runs (Expo AuthSession for native; Google Identity Services / OAuth 2.0 for web).
4. Client sends `{ fullName, phone, googleIdToken }` to `POST /api/v1/public/auth/google`.
5. Backend verifies `googleIdToken` with Google's token endpoint (audience = configured `GOOGLE_CLIENT_ID`), upserts a customer identity in a new `customer_identities` table keyed by `(google_sub)` and maps to `app_users` per salon by phone, issues a **customer-scoped JWT** (`role = 'customer'`, `aud = 'salon-app'`, short expiry, refresh token or re-auth via Google).
6. Client stores the token securely (`expo-secure-store` on native; `httpOnly` cookie or secure storage on web — see §7.2) and navigates to **Home (Nearby Salons)**.

**Important:** The existing SalonStudio `requireAuth` + `authorize(...)` middleware protects staff/owner routes and must **never** accept a customer token. Customer routes live under `/api/v1/public/*` with a dedicated `requireCustomerAuth` middleware. No existing admin endpoint is opened to customers.

### 2.3 Edge cases

| Case | Handling |
|------|----------|
| Google account email differs from any previous email | Phone is the key; email stored optionally on identity record only. |
| Phone already exists in `app_users` for a salon | Reuse that `app_users` row; do not duplicate. Optionally update `name` if blank; never silently overwrite a name set by the salon. |
| Google sign-in cancelled | Stay on login screen, no error toast. |
| Invalid/expired Google ID token | `401 GOOGLE_TOKEN_INVALID` → clear message, allow retry. |
| Location permission denied | Show clear explanation + "Enable location" / manual city or pincode fallback (v1: manual pincode/coordinate fallback so the app is usable). |
| No salons within 2 km | Empty state: "No salons nearby right now" + radius toggle (2 km default → 5 km / 10 km) and change location. |
| Salon has no geolocation set | Excluded from nearby results until the salon sets coordinates in admin settings. |

---

## 3. Screens & Navigation

Navigation: single bottom-tab stack after login (3 tabs max) — **Home**, **Bookings** (current + history), **Profile** (minimal: name, phone, sign out). Bookings can also be reached from a confirmation banner on Home.

### 3.1 Screen 1 — Login (`/login`)

- Brand header: SalonStudio/SalonStudio purple mark + "SalonApp" wordmark; short tagline "Book your next salon visit near you".
- Two labelled required fields: **Full name**, **Phone number** (with `+91` prefix hint).
- One primary Google button with the Google "G" mark: **"Continue with Google"**.
- No "Sign up", no "Log in with email", no password field, no OTP link.
- Helper note: "We use your name and phone to match your salon bookings."
- Loading state on button while Google flow/API runs; full inline validation; accessible labels and 44 px touch targets.
- Responsive: card centred on web/tablet, full-width with 16 px padding on phones, fonts ≥ 14 px.

### 3.2 Screen 2 — Home / Nearby Salons (`/`)

- Top bar: location chip ("Near me · <area>" with change-location action), notification-free, avatar initials.
- Section header: **"Salons near you"** + subtitle "Within 2 km · available today".
- Radius control: segmented chip `2 km` (default) · `5 km` · `10 km`.
- **Salon card list** (ordered by distance, then by next available slot):
  - Salon photo/logo or coloured initial tile (same `avatarColor` concept as admin)
  - Salon name, address, distance ("0.8 km away"), open/closed indicator
  - **Next available slot** badge (e.g. "Next: 3:30 PM") and a horizontal scrollable row of **available time chips** (e.g. `11:00`, `11:30`, `12:30`, …)
  - Starting price ("Services from ₹399")
  - Tap card or a time chip → opens **Salon & Service Selection** with that slot preselected.
- Pull-to-refresh + skeleton loaders; empty state with radius/permission actions.
- Current appointment banner pinned above the list when an upcoming booking exists: "Upcoming · Today 4:00 PM at <Salon>" → tap opens Booking Detail.

### 3.3 Screen 3 — Service Selection & Booking (`/salon/:id/book`)

- Salon header: photo, name, address, distance, today's hours.
- **Step 1 — Select services**: list of active services for that salon (name, duration, price for the customer's category, description optionally expandable), multi-select with quantity or add/remove; running total summary bar at bottom ("2 services · ₹1,100 · 90 min").
- **Step 2 — Select time**: date strip (today + next 6 days) + available slot grid based on selected total duration, salon working hours, existing bookings, staff/resource capacity. Disabled slots are shown greyed with reason ("Booked").
- **Step 3 — Confirm**: summary sheet/modal on small screens (bottom sheet) or inline card showing salon, services, date/time, duration, total amount, customer name & phone; **Confirm Booking** primary button.
- On success: confirmation screen/card with booking ID, status `Confirmed`, "View my bookings" and "Back to salons".
- Validation: at least one service + one slot required; conflict (`409 SLOT_UNAVAILABLE`) refreshes slots and shows a clear retry message; idempotency key on POST to prevent double booking.

### 3.4 Screen 4 — My Bookings (`/bookings`)

- Segmented tabs: **Upcoming / Current** and **History**.
- **Current/Upcoming**: card(s) with salon name, date, time, services, duration, amount, status chip (`Confirmed`, `Waiting`), tap for detail modal with salon address & phone.
- **History**: chronological list (newest first) with salon, date, services, amount, status chip (`Completed`, `Cancelled`, `No-Show`); grouped by month; pull-to-refresh; empty states.
- On small screens, tapping a booking opens a **modal/bottom-sheet preview** (never an inline expanding panel that breaks layout), matching the responsive pattern used in SalonStudio admin pages.

### 3.5 Screen 5 — Profile (`/profile`) — minimal

- Name, phone, "Sign out" button (revokes customer session).
- No editable profile fields in v1 (name/phone come from login; edits can be handled by the salon).

---

## 4. Design System (matching SalonStudio)

Tokens copied from `salon/frontend/src/styles/_variables.scss` (canonical spec §2). Implement as a single `src/theme/tokens.ts` consumed by all components.

| Token | Hex | Usage |
|-------|-----|-------|
| `primary` | `#7652BE` | Brand purple, links, icon accents |
| `primaryHover` | `#6242A5` | Pressed/hover |
| `primaryStrong` | `#7331B6` | Primary buttons, selected chips |
| `primaryVivid` | `#A22EF5` | Gradient accent |
| `primarySoft` | `#EEE8FC` | Soft fills, selected cards |
| `primaryLavender` | `#EFEAF9` | Section header tint |
| `primaryPale` | `#F5F2FE` | Page lavender wash |
| `background` | `#F8F9FC` | Page background |
| `surface` | `#FFFFFF` | Cards, sheets, modals |
| `surfaceMuted` | `#F8F5FC` | Inner wash, inputs |
| `foreground` | `#182033` | Primary text |
| `muted` | `#596579` | Secondary text |
| `textMuted` | `#667085` | Placeholders (AA on white) |
| `textInverse` | `#FFFFFF` | Text on purple |
| `border` | `#E2E6EF` | Card/input borders |
| `borderSoft` | `#EEEAF7` | Dividers |
| `successSoft` / `successText` | `#DCFCE7` / `#15803D` | Confirmed / available |
| `warningSoft` / `warningText` | `#FEF3C7` / `#B45309` | Waiting |
| `errorSoft` / `errorText` | `#FEE2E2` / `#B91C1C` | Cancelled, validation |
| `infoSoft` / `infoText` | `#DBEAFE` / `#1D4ED8` | Completed |

**Typography:** Inter + Noto Sans Devanagari; body 15–16 px, secondary 13–14 px, section title 20 px, screen title 24–28 px, **never below 13 px for readable text** (12 px only for non-essential badges, avoid on mobile).

**Spacing:** 4 / 8 / 12 / 16 / 24 / 32 px. **Radii:** control 8 px, card 12 px, sheet 16 px, pill 999 px. **Touch targets:** ≥ 44 px. **Elevation:** `shadowCard = 0 1px 2px rgba(24,32,51,.04), 0 4px 12px rgba(24,32,51,.05)`, `shadowOverlay = 0 8px 24px rgba(24,32,51,.12)`.

**Responsive rules (same discipline as admin mobile work):**
- No fixed-width containers that overflow small screens (320 px minimum supported width).
- Horizontal scroll only inside data lists/chip rows, never on the page body.
- Preview/detail on small screens uses a **modal / bottom sheet**, not stacked inline panels.
- Status chips and buttons wrap or scroll cleanly; labels never truncate into overlap.

---

## 5. Data Model (existing + minimal additions)

### 5.1 Existing tables used as-is (same DB)

- `salons` — `id, name, address, city, state, pincode, logo_url, latitude, longitude, location (PostGIS POINT 4326)` (migration `055_salon_geolocation.sql`).
- `app_users` — `id, salon_id, name, phone, email, gender, dob, notes, created_at` (`UNIQUE (salon_id, phone)`). **Customer booking identity.**
- `services` / `service_category_prices` — `id, salon_id, name, price, duration_minutes, description, is_active`, plus women/men/child prices.
- `appointments` — `id, salon_id, customer_id, staff_id, resource_id, appointment_date, start_time, duration_minutes, customer_type, status, total_price, notes, created_at`.
- `appointment_services` — snapshot of `service_id, service_name, price, quantity`.
- `staff`, `resources` — used by backend availability engine.

### 5.2 New tables required on the backend (see `API_CONTRACT.md`)

```sql
-- Google identity → customer mapping (one Google account can book at many salons)
CREATE TABLE customer_identities (
  id           BIGSERIAL PRIMARY KEY,
  google_sub   TEXT NOT NULL UNIQUE,
  email        TEXT,
  full_name    TEXT NOT NULL,
  phone        TEXT NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_login   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Customer-scoped refresh session (optional if short-lived access tokens + Google re-auth)
CREATE TABLE customer_sessions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  identity_id  BIGINT NOT NULL REFERENCES customer_identities(id) ON DELETE CASCADE,
  token_hash   TEXT NOT NULL UNIQUE,
  expires_at   TIMESTAMPTZ NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Booking idempotency for mobile retry safety
CREATE TABLE customer_booking_idempotency (
  key          TEXT PRIMARY KEY,
  identity_id  BIGINT NOT NULL REFERENCES customer_identities(id) ON DELETE CASCADE,
  salon_id     BIGINT NOT NULL REFERENCES salons(id) ON DELETE CASCADE,
  response     JSONB NOT NULL,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

**Tenant isolation:** all customer queries are scoped by `identity_id` (derived from verified token) and by `salon_id` on booking/availability; no endpoint accepts an arbitrary `salon_id` to read another customer's bookings.

---

## 6. API Surface (summary — full contracts in `API_CONTRACT.md`)

All under `https://api.salonstudio.space/api/v1/public`, CORS-allowed for `https://app.salonstudio.space`, `Cache-Control: no-store` on authenticated responses.

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/auth/google` | Verify Google ID token + name + phone → customer token |
| POST | `/auth/refresh` | Refresh customer session |
| POST | `/auth/logout` | Revoke session |
| GET | `/me` | Logged-in customer profile |
| GET | `/salons/nearby?lat=&lng=&radiusMeters=2000` | Salons within radius + next availability |
| GET | `/salons/:id/services` | Active services with category-aware prices |
| GET | `/salons/:id/slots?date=&durationMinutes=` | Available time slots |
| POST | `/appointments` | Create booking (idempotent) |
| GET | `/appointments?scope=current\|history` | Current + past bookings for this customer |
| GET | `/appointments/:id` | Single booking detail |

**Availability rules (backend):** derive from salon working hours/settings, active services' combined duration, existing `appointments` with status in `('confirmed','waiting','completed')`, staff and resource capacity; slot step = 30 min; no booking in the past; reject conflicts with `409 SLOT_UNAVAILABLE`.

---

## 7. Security, Privacy & Compliance

### 7.1 Authentication
- Verify Google ID tokens server-side against Google JWKS/tokeninfo; never trust client-supplied `sub`/email.
- Customer JWT signed with a distinct secret or `aud: 'salon-app'`; **cannot** be used on `/api/v1/*` admin routes (`requireAuth` checks `aud`/role).
- Admin JWT **cannot** be used on customer routes.
- Rate limit `/auth/google` and `/appointments` per IP + phone (e.g. 20/min, 5 bookings/10 min).

### 7.2 Token storage
- Native: `expo-secure-store` (Keychain / Keystore).
- Web: prefer `httpOnly; Secure; SameSite=None` cookie on `app.salonstudio.space` (same-site with API subdomain `salonstudio.space`); fallback to in-memory + secure refresh flow if cookie scope is unavailable. Never persist long-lived tokens in `localStorage`.

### 7.3 Data protection
- HTTPS everywhere (TLS 1.2+); HSTS on `app.salonstudio.space` and `api.salonstudio.space`.
- CORS allowlist strictly `https://app.salonstudio.space` (plus localhost for dev); credentials enabled only if cookie auth used.
- Phone is PII: log only masked phone in application logs; encrypt at rest via managed Postgres; restrict DB access to backend service role.
- Google sign-in button follows Google Brand Guidelines; privacy note on login screen explains name/phone usage.
- No third-party analytics that exfiltrate phone/PII; if analytics added, hash phone or omit identifiers.

### 7.4 Input validation
- Full name: 1–120 chars, trimmed, Unicode/Devanagari supported.
- Phone: normalize to 10-digit Indian mobile (`/^[6-9]\d{9}$/` after stripping `+91`, spaces, dashes, parentheses).
- Coordinates: valid lat/lng finite numbers; radius clamp 500–10000 m (default 2000).
- Booking: service IDs must belong to target active salon; date not in past; duration 5–720 min; idempotency key required.

---

## 8. Error & Empty States

| State | Copy / Behaviour |
|-------|------------------|
| Validation on login | Inline "Enter your full name" / "Enter a valid 10-digit mobile number"; Google button disabled or shows errors without opening OAuth. |
| Google cancelled | No error; return to form preserving inputs. |
| Network offline | Banner "You're offline. Check your connection and retry." + retry button; cached last-known bookings shown read-only where safe. |
| Location denied | "Location access is off. Enable it to see salons near you." + Enable / Enter pincode. |
| No salons in 2 km | "No salons within 2 km" + widen to 5 km / 10 km + change location. |
| No slots for chosen date | "No slots left on this day" + auto-highlight next day with availability. |
| Slot taken at confirm | "That time was just booked. Pick another slot." + refresh slots. |
| Empty history | "No past visits yet. Your completed appointments will appear here." |
| Session expired | Clear token, return to Login with message "Please sign in again with Google." |

---

## 9. Open Decisions (confirm before implementation)

1. **v1 cancellation:** should the customer be able to cancel an upcoming booking in-app, or only view it? Default spec: view-only in v1; `POST /appointments/:id/cancel` can be a fast v1.1 addition.
2. **Customer category (women/men/child):** default `women` for price display unless provided at booking. Should v1 include a 3-way chip selector? Recommended: include a compact selector on the booking screen if category prices differ; otherwise default `women`.
3. **Staff preference:** v1 lets backend assign the next available staff/resource (no staff picker) to keep the UI simple.
4. **Web auth cookie vs token:** finalise during backend implementation based on Vercel/API domain cookie scope (`salonstudio.space`).
5. **Deep links:** optional `salonapp://` / universal links for booking confirmation; defer to v1.1 unless needed for Vercel launch.

---

## 10. Definition of Production Ready

- All `FR-*` and `NFR-*` in `REQUIREMENTS.md` met and verified.
- All `TASK-*` items in `TASKS.md` checked off.
- Backend endpoints deployed on `api.salonstudio.space` with integration + tenant-isolation tests passing.
- Web app deployed and live at `https://app.salonstudio.space` with valid TLS, CORS, CSP, and monitoring.
- Native iOS/Android builds passing via EAS (even if store rollout follows web launch).
- QA matrix in `TESTING_CHECKLIST.md` signed off on 320 px / 360 px / 390 px / 768 px / 1440 px and iOS/Android browsers.
