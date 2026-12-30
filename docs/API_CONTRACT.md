# SalonApp — API Contract (`https://api.salonstudio.space`)

This document defines the **new public/customer endpoints** to add to the existing SalonStudio backend (`salon/backend`) so the React Native app can operate on the **same database** without exposing staff/owner endpoints.

**Base URL:** `https://api.salonstudio.space/api/v1/public`
**Local dev:** `http://localhost:4000/api/v1/public` (configurable via `EXPO_PUBLIC_API_BASE_URL`)
**Content-Type:** `application/json; charset=utf-8`
**Auth:** `Authorization: Bearer <customer_jwt>` on all endpoints except `POST /auth/google` and `POST /auth/refresh`.
**Caching:** `Cache-Control: no-store` on all responses.
**CORS:** `https://app.salonstudio.space` only (plus `exp://localhost:8081` / `http://localhost:8081` in dev).

---

## 0. Shared conventions

### Error shape (same as existing backend `ApiError`)
```json
{
  "error": {
    "message": "Human-readable message",
    "code": "MACHINE_CODE",
    "fieldErrors": { "phone": "Enter a valid 10-digit mobile number." }
  }
}
```

### Status codes
| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Validation error (`VALIDATION_ERROR`) |
| 401 | Missing/expired customer token (`UNAUTHORIZED`) or bad Google token (`GOOGLE_TOKEN_INVALID`) |
| 403 | Valid admin token used on customer route or vice versa (`FORBIDDEN`) |
| 404 | Salon/appointment not found (`NOT_FOUND`) |
| 409 | Slot conflict (`SLOT_UNAVAILABLE`) or duplicate idempotency payload (`IDEMPOTENCY_CONFLICT`) |
| 429 | Rate limited (`RATE_LIMITED`) |
| 500/503 | Server/database unavailable |

### Auth token claims
```json
{
  "sub": "<customer_identities.id>",
  "role": "customer",
  "aud": "salon-app",
  "iss": "salonstudio",
  "iat": 1735550000,
  "exp": 1735636400
}
```
- Existing `requireAuth` middleware MUST reject `aud: 'salon-app'` / `role: 'customer'`.
- New `requireCustomerAuth` middleware MUST reject staff/admin tokens (`aud !== 'salon-app'`).
- Access token TTL: 24 h; refresh token stored hashed in `customer_sessions` (30 days).

---

## 1. `POST /auth/google` — Google login with name + phone

**Request**
```json
{
  "fullName": "Amit Sharma",
  "phone": "+91 98765 43210",
  "googleIdToken": "<ID token from Google Sign-In>"
}
```
- `fullName` required, 1–120 chars trimmed.
- `phone` required, normalises to 10 digits `[6-9]\d{9}`.
- `googleIdToken` required.

**Backend steps**
1. Verify `googleIdToken` via Google JWKS (`https://www.googleapis.com/oauth2/v3/certs`): check `iss`, `aud = GOOGLE_CLIENT_ID`, `exp`, signature, extract `sub` and `email`.
2. Upsert `customer_identities` by `google_sub`, updating `phone`/`full_name`/`email`/`last_login`.
3. Issue customer JWT + refresh session token (hashed in `customer_sessions`).

**Response `200`**
```json
{
  "token": "<customer_jwt>",
  "tokenType": "Bearer",
  "expiresIn": 86400,
  "refreshToken": "<opaque refresh token>",
  "customer": {
    "id": "12",
    "fullName": "Amit Sharma",
    "phone": "9876543210"
  }
}
```

**Errors:** `400 VALIDATION_ERROR` (fieldErrors), `401 GOOGLE_TOKEN_INVALID`, `429 RATE_LIMITED`.

---

## 2. `POST /auth/refresh`

**Request:** `{ "refreshToken": "<opaque token>" }`
**Response `200`:** same shape as `/auth/google` (new token + rotated refresh token).
**Errors:** `401 UNAUTHORIZED`, `429 RATE_LIMITED`.

## 3. `POST /auth/logout` (customer auth)

**Request:** `{ "refreshToken": "<optional>" }`
**Response `200`:** `{ "ok": true }` — revokes session(s).

## 4. `GET /me` (customer auth)

**Response `200`**
```json
{ "customer": { "id": "12", "fullName": "Amit Sharma", "phone": "9876543210" } }
```

---

## 5. `GET /salons/nearby` (customer auth)

**Query params**
| Param | Type | Default | Notes |
|-------|------|---------|-------|
| `lat` | number | required | -90..90 |
| `lng` | number | required | -180..180 |
| `radiusMeters` | integer | `2000` | clamp 500..10000 |

**SQL pattern (PostGIS, migration 055)**
```sql
SELECT s.*,
  ST_Distance(s.location::geography, ST_MakePoint($1, $2)::geography) AS distance_m
FROM salons s
WHERE s.location IS NOT NULL
  AND ST_DWithin(s.location::geography, ST_MakePoint($1, $2)::geography, $3)
ORDER BY distance_m ASC
LIMIT 50;
```
Batch-compute `nextAvailableSlot` and `startingPrice` for returned salon IDs (no N+1).

**Response `200`**
```json
{
  "radiusMeters": 2000,
  "salons": [
    {
      "id": "5",
      "name": "Elite Unisex Salon",
      "address": "12 MG Road, Indiranagar, Bengaluru",
      "city": "Bengaluru",
      "logoUrl": "https://...",
      "latitude": 12.9781,
      "longitude": 77.6408,
      "distanceMeters": 780,
      "isOpenNow": true,
      "startingPrice": 399,
      "nextAvailable": {
        "date": "2026-12-30",
        "startTime": "11:30"
      },
      "quickSlots": ["11:30", "12:00", "13:30", "15:00"]
    }
  ]
}
```
`quickSlots` = up to 6 next available half-hour starts for today (30-minute default duration), empty array if none.

---

## 6. `GET /salons/:id/services` (customer auth)

**Response `200`**
```json
{
  "salon": { "id": "5", "name": "Elite Unisex Salon", "address": "..." },
  "services": [
    {
      "id": "21",
      "name": "Hair Cut & Style",
      "durationMinutes": 45,
      "description": "...",
      "imageUrl": null,
      "price": 599,
      "categoryPrices": { "women": 599, "men": 499, "child": 349 }
    }
  ]
}
```
Only `is_active = true` services. Price fields include category prices if configured.

## 7. `GET /salons/:id/slots` (customer auth)

**Query params**
| Param | Type | Notes |
|-------|------|-------|
| `date` | `YYYY-MM-DD` | required, not in past |
| `durationMinutes` | integer | required, derived from selected services (5–720) |

**Availability engine rules**
- Working hours from salon settings (default 10:00–19:30 if unset), closed days excluded.
- Half-hour step from opening; slot must satisfy `start + duration <= closing`.
- Exclude slots overlapping existing `appointments` where `status IN ('confirmed','waiting','completed')` for that salon, respecting staff/resource capacity.
- Exclude slots already starting in the past (with small 15-min buffer optional).
- Single batch query for the day; no N+1.

**Response `200`**
```json
{
  "salonId": "5",
  "date": "2026-12-30",
  "durationMinutes": 60,
  "slots": [
    { "startTime": "11:00", "endTime": "12:00", "available": true },
    { "startTime": "11:30", "endTime": "12:30", "available": false, "reason": "Booked" }
  ]
}
```

---

## 8. `POST /appointments` (customer auth)

**Headers:** `Idempotency-Key: <uuid>` (required)

**Request**
```json
{
  "salonId": "5",
  "date": "2026-12-30",
  "startTime": "15:30",
  "customerType": "women",
  "notes": "",
  "services": [
    { "serviceId": "21", "quantity": 1 },
    { "serviceId": "24", "quantity": 1 }
  ]
}
```
- `customerType`: `women` | `men` | `child` (default `women`).
- `services`: ≥ 1 item, all active and belonging to `salonId`.

**Backend transaction**
1. Check `customer_booking_idempotency` by `(key, identity_id, salon_id)` → return stored response if present.
2. `SELECT ... FOR UPDATE` on salon/day appointment rows (or advisory lock on `(salon_id, date)`) to serialise bookings.
3. Recompute availability for `duration = SUM(service.duration_minutes * quantity)`; if unavailable → `409 SLOT_UNAVAILABLE`.
4. Upsert `app_users` by `(salon_id, phone)` from `customer_identities.phone`; reuse existing row.
5. Compute `total_price` server-side from category-aware service prices × quantity.
6. Insert `appointments` (`status='confirmed'`, `customer_type`, `start_time`, `duration_minutes`, `total_price`, `notes`) and `appointment_services` snapshots.
7. Store idempotency response and commit.

**Response `201`**
```json
{
  "appointment": {
    "id": "908",
    "salonId": "5",
    "salonName": "Elite Unisex Salon",
    "salonAddress": "12 MG Road, Indiranagar, Bengaluru",
    "salonPhone": "+91 80 4123 4567",
    "date": "2026-12-30",
    "startTime": "15:30",
    "endTime": "16:30",
    "durationMinutes": 60,
    "customerType": "women",
    "status": "confirmed",
    "totalPrice": 1100,
    "notes": "",
    "services": [
      { "serviceId": "21", "name": "Hair Cut & Style", "price": 599, "quantity": 1 }
    ],
    "createdAt": "2026-12-30T09:12:00.000Z"
  }
}
```

**Errors:** `400 VALIDATION_ERROR`, `404 NOT_FOUND` (salon/service), `409 SLOT_UNAVAILABLE`, `409 IDEMPOTENCY_CONFLICT`, `429 RATE_LIMITED`.

---

## 9. `GET /appointments` (customer auth)

**Query:** `scope=current|history|all` (default `all`)

Customer identity → set of phones (`customer_identities.phone`); find matching `app_users` rows across salons; return their appointments joined with `salons`.

- `current`: `appointment_date >= today` AND `status IN ('confirmed','waiting')`
- `history`: `appointment_date < today` OR `status IN ('completed','cancelled','no-show')`

**Response `200`**
```json
{
  "current": [ { "id": "908", "salonName": "...", "date": "...", "startTime": "...", "status": "confirmed", "totalPrice": 1100, "services": [ { "name": "Hair Cut & Style", "price": 599, "quantity": 1 } ] } ],
  "history": [ { "id": "812", "salonName": "...", "date": "2026-11-02", "startTime": "11:00", "status": "completed", "totalPrice": 899, "services": [ ... ] } ]
}
```
Sorted newest-first (current sorted soonest-first). Strictly scoped to the authenticated customer.

## 10. `GET /appointments/:id` (customer auth)

**Response `200`:** single appointment object (same shape as §8) with salon address/phone and service snapshots.
**Errors:** `404 NOT_FOUND` if appointment does not belong to this customer.

---

## 11. Backend implementation checklist (in `salon` repo)

- [ ] Migration `056_customer_identities.sql` (tables + indexes above).
- [ ] `config` additions: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (web OAuth code exchange if needed), `CUSTOMER_JWT_SECRET` or `aud`-scoped signing, `CUSTOMER_REFRESH_TTL_DAYS`, `CORS_ORIGIN_APP`.
- [ ] `middleware/customerAuth.js` (`requireCustomerAuth`) + ensure `requireAuth` rejects `role='customer'`.
- [ ] `controllers/publicAuthController.js` (Google ID token verification via `google-auth-library` or JWKS).
- [ ] `services/availabilityService.js` shared by customer slots + admin appointment form (single source of truth).
- [ ] `controllers/publicSalonController.js` (PostGIS nearby, services, slots).
- [ ] `controllers/publicAppointmentController.js` (idempotent transactional booking, my appointments).
- [ ] `routes/public.js` mounted at `/api/v1/public` with rate limiters.
- [ ] CORS allowlist extended with `https://app.salonstudio.space`.
- [ ] Integration tests: Google token verification, phone normalization, PostGIS radius, slot conflicts, concurrency double-booking, idempotency, tenant isolation, admin-token rejection, customer-token rejection on admin routes.
