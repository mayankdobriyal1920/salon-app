# SalonApp — QA & Release Checklist

Maps directly to `REQUIREMENTS.md` (`FR-*`, `NFR-*`) and `TASKS.md`.
**Release gate:** every P0 item `[x]`, every P1 item `[x]` or explicitly waived by product owner with a dated follow-up.

---

## 1. Login & Auth

- [ ] `FR-01.1` Only Full name + Phone number fields and one "Continue with Google" button; **no manual login or signup button** anywhere.
- [ ] `FR-01.3` Google profile name prefills and is editable; 120-char limit enforced.
- [ ] `FR-01.4` Phone normalization: `9876543210`, `+91 98765 43210`, `+91-98765-43210`, `(98765) 43210` all accepted; `12345`, `abcdefghij`, `0987654321` rejected with inline error.
- [ ] `FR-01.5` Empty name / empty phone / both empty show inline errors and do **not** open Google OAuth.
- [ ] `FR-01.6` Expired / wrong-audience / tampered Google ID token rejected with `401 GOOGLE_TOKEN_INVALID`.
- [ ] `FR-01.7` Cancelling Google sign-in returns to Login with inputs preserved and no error.
- [ ] `FR-02.2` Cold start / page reload keeps session (no repeated login).
- [ ] `FR-02.3` Expired or revoked token redirects to Login with friendly copy.
- [ ] `FR-02.4` Sign out revokes session; back navigation cannot reach protected tabs.
- [ ] `NFR-03.2` Customer JWT returns `403` on every `/api/v1/*` admin endpoint.
- [ ] `NFR-03.3` Admin JWT returns `403` on every `/api/v1/public/*` endpoint.

## 2. Nearby Salons & Location

- [ ] `FR-03.1` Location permission requested once; coordinates sent to `/salons/nearby`.
- [ ] `FR-03.2` Default radius 2 km; 5 km and 10 km switches refetch and update list.
- [ ] `FR-03.3` Returned salons all ≤ selected radius, sorted by distance then next availability; verify distance math against a known coordinate.
- [ ] `FR-03.4` Each card shows name, address, distance, logo/initial, open status, starting price, next available slot.
- [ ] `FR-03.5` Quick-slot chips scroll horizontally and tap opens Booking with slot preselected.
- [ ] `FR-03.6` Permission denied → explanation + Enable location + manual/pincode fallback; app remains usable.
- [ ] `FR-03.7` No salons within 2 km → empty state with widen-radius and change-location actions.
- [ ] `BR-02` Salons without geolocation never appear in nearby results.

## 3. Services & Availability

- [ ] `FR-04.1` Only active services of the chosen salon are shown; inactive services hidden.
- [ ] `FR-04.2` Price matches category pricing (women/men/child) and duration matches admin.
- [ ] `FR-04.3` Multi-select updates total price and total duration live and matches backend total at confirm.
- [ ] `FR-04.4` Date strip shows today + 6 days; past dates disabled.
- [ ] `FR-04.5` Slots respect salon hours, 30-min step, service total duration, existing confirmed/waiting/completed appointments, staff/resource capacity.
- [ ] `FR-04.6` Booked/past slots disabled with "Booked"; no-slot day shows message and next-available-day hint.
- [ ] `NFR-04.2` Two concurrent booking requests for the same slot → exactly one succeeds, other gets `409 SLOT_UNAVAILABLE`.

## 4. Booking

- [ ] `FR-05.1` Confirm modal/sheet shows salon, services, date/time, duration, total, customer name & phone.
- [ ] `FR-05.2` `Idempotency-Key` sent; double-tapping Confirm creates exactly one appointment.
- [ ] `FR-05.3` Booking appears in SalonStudio admin `/appointments` and `/appointments/list` for that salon, under the same `app_users` phone row (no duplicate customer row).
- [ ] `FR-05.4` `appointment_services` snapshots match selected services, prices, quantities.
- [ ] `FR-05.5` `409 SLOT_UNAVAILABLE` refreshes slots and shows retry message without losing service selection.
- [ ] `FR-05.6` Success shows booking ID, `Confirmed` status, and working "View my bookings" / "Back to salons" actions.
- [ ] `NFR-03.6` Booking rate limit returns `429 RATE_LIMITED` after threshold.

## 5. My Bookings & Profile

- [ ] `FR-06.1` Current/Upcoming vs History tabs classify by date + status per `API_CONTRACT §9`.
- [ ] `FR-06.2` Upcoming booking banner appears on Home and links to booking detail.
- [ ] `FR-06.3` Cards show salon, date/time, services, duration, amount, status chip matching admin labels/colours.
- [ ] `FR-06.4` History sorted newest first, grouped by month; pull-to-refresh; empty state.
- [ ] `FR-06.5` Tapping a booking opens a **modal/bottom-sheet preview** on small screens (not inline expansion); X close + backdrop + Escape work; focus returns.
- [ ] `FR-06.6` Customer A cannot see Customer B's bookings by any ID/query manipulation.
- [ ] `FR-07.1–07.3` Profile shows name/phone and Sign out only.

## 6. UI / Responsive / A11y

- [ ] `NFR-01.2` No horizontal page overflow at **320, 360, 390, 414, 768, 1024, 1440 px**; scroll confined to lists/chip rows.
- [ ] `NFR-01.3` Body ≥ 14 px, secondary ≥ 13 px; no squeezed tiny fonts, no overlapping service name / duration / price.
- [ ] `NFR-01.4` All touch targets ≥ 44 × 44 px.
- [ ] `NFR-01.6` Detail previews use modal/bottom sheet on phones.
- [ ] `NFR-01.7` Tokens/colours/chips match SalonStudio admin.
- [ ] `NFR-01.9` Devanagari names and addresses render without clipping or tofu.
- [ ] `NFR-05.1–05.4` Screen-reader labels, focus order, Escape/backdrop dismissal, contrast ≥ 4.5:1 body, reduced motion respected.

## 7. Network, Security & Ops

- [ ] Offline: clear banner + retry; cached bookings shown read-only where safe.
- [ ] 500/503 from API: friendly retry, no crash or blank screen.
- [ ] HTTPS enforced on both domains; HSTS, CSP, nosniff, DENY framing headers verified via `curl -I`.
- [ ] CORS preflight from `https://app.salonstudio.space` succeeds; from arbitrary origin fails.
- [ ] Phone numbers masked in logs, Sentry payloads, and analytics (no PII leakage).
- [ ] Health checks + error alerts active for app and API.
- [ ] `npm run typecheck`, `npm run lint`, Jest unit, backend integration, and E2E suites all green in CI.

## 8. Device / Browser Matrix

| Platform | Targets |
|----------|---------|
| iOS | iPhone SE (375 px), iPhone 13/14 (390 px), iPhone 15 Pro Max (430 px), iOS Safari + native |
| Android | 320 px small Android, 360 px, 390 px, tablet 768 px, Chrome Android + native |
| Web | Chrome, Safari, Firefox, Edge at 768 / 1024 / 1440 px on `https://app.salonstudio.space` |

## 9. Production Smoke Test (post-deploy)

- [ ] `GET https://api.salonstudio.space/health` → 200
- [ ] `https://app.salonstudio.space` loads with valid TLS and correct CSP
- [ ] Google login → Nearby 2 km → select service + slot → Confirm → visible in SalonStudio admin
- [ ] Bookings tab shows current + history; profile Sign out works
- [ ] 48 h monitoring: no elevated 5xx, auth failure, or booking failure rate
