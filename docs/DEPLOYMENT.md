# SalonApp — Deployment Guide

**Web:** `https://app.salonstudio.space` (Vercel, Expo web static export)
**API:** `https://api.salonstudio.space/api/v1/public` (existing SalonStudio backend, same PostgreSQL)
**Native:** iOS / Android via EAS (optional rollout after web launch)

---

## 1. Architecture

```
Customer device / browser
   │  HTTPS
   ▼
https://app.salonstudio.space   (Vercel CDN → Expo react-native-web static export)
   │  HTTPS + CORS allowlist
   ▼
https://api.salonstudio.space/api/v1/public   (Express + requireCustomerAuth)
   │  same DB
   ▼
PostgreSQL (salons, app_users, appointments, services, customer_identities)
```

Google Sign-In issues an ID token on the client; the backend verifies it against Google JWKS. No Firebase or separate database is introduced.

---

## 2. Environment Variables

### App (`EXPO_PUBLIC_*` are embedded in the web bundle — never put secrets here)
| Variable | Value (prod) | Notes |
|----------|--------------|-------|
| `EXPO_PUBLIC_API_BASE_URL` | `https://api.salonstudio.space/api/v1` | No trailing slash |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB` | `<web client id>.apps.googleusercontent.com` | Authorized origin `https://app.salonstudio.space` |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID_IOS` | `<ios client id>.apps.googleusercontent.com` | EAS bundle identifier |
| `EXPO_PUBLIC_GOOGLE_CLIENT_ID_ANDROID` | `<android client id>.apps.googleusercontent.com` | EAS package name + SHA-1 |
| `EXPO_PUBLIC_APP_URL` | `https://app.salonstudio.space` | OAuth redirect base |
| `EXPO_PUBLIC_SENTRY_DSN` | `<public dsn>` | Optional, PII-scrubbed |

### Backend (`salon/backend` — server-only secrets)
| Variable | Notes |
|----------|-------|
| `GOOGLE_CLIENT_ID` | Server verification audience |
| `GOOGLE_CLIENT_SECRET` | Only if web uses authorization-code exchange |
| `CUSTOMER_JWT_SECRET` or distinct `aud` signing | Must not accept admin tokens |
| `CUSTOMER_ACCESS_TTL_SECONDS` | e.g. `86400` |
| `CUSTOMER_REFRESH_TTL_DAYS` | e.g. `30` |
| `CORS_ORIGIN_APP` | `https://app.salonstudio.space` |

`.env.example` committed; `.env*`, `dist/`, `.expo/`, `node_modules/` in `.gitignore`.

---

## 3. Vercel Setup (Web)

1. Connect GitHub repo `mayankdobriyal1920/salon-app` in Vercel.
2. Build settings:
   - **Build Command:** `npx expo export --platform web`
   - **Output Directory:** `dist`
   - **Install Command:** `npm ci`
   - **Node:** 20.x (or version matching Expo SDK)
3. `vercel.json`:
   ```json
   {
     "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
     "headers": [
       {
         "source": "/(.*)",
         "headers": [
           { "key": "Strict-Transport-Security", "value": "max-age=63072000; includeSubDomains; preload" },
           { "key": "X-Content-Type-Options", "value": "nosniff" },
           { "key": "X-Frame-Options", "value": "DENY" },
           { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
           { "key": "Permissions-Policy", "value": "geolocation=(self), camera=(), microphone=()" },
           { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self' 'unsafe-inline' https://accounts.google.com; connect-src 'self' https://api.salonstudio.space https://www.googleapis.com https://oauth2.googleapis.com; img-src 'self' data: blob: https:; style-src 'self' 'unsafe-inline'; frame-src https://accounts.google.com; frame-ancestors 'none'" }
         ]
       }
     ]
   }
   ```
   *(Tighten CSP `script-src`/`style-src` based on Expo web's emitted bundle during TASK-804.)*
4. Add Domain `app.salonstudio.space` in Vercel → Project Settings → Domains; set DNS `CNAME cname.vercel-dns.com` (or A records per Vercel instructions), wait for TLS issuance.
5. Configure env vars in Vercel Project Settings for Production and Preview.
6. Enable "Automatically expose System Environment Variables" off; no secrets in `EXPO_PUBLIC_*`.

---

## 4. Backend Deployment (`api.salonstudio.space`)

1. In `salon/backend`, add migration `056_customer_identities.sql` and run the migration job before app release.
2. Deploy the updated backend with `/api/v1/public` routes and CORS origin `https://app.salonstudio.space`.
3. Verify:
   ```bash
   curl -i https://api.salonstudio.space/health
   curl -i -X OPTIONS https://api.salonstudio.space/api/v1/public/auth/google \
     -H "Origin: https://app.salonstudio.space" \
     -H "Access-Control-Request-Method: POST"
   ```
   Expect `access-control-allow-origin: https://app.salonstudio.space` and `Cache-Control: no-store` on API responses.
4. Run the backend integration suite (public auth, nearby, slots, booking, isolation, admin-token rejection) against staging DB before production.

---

## 5. Google Cloud Console Setup

1. Create/select GCP project → **APIs & Services → OAuth consent screen** (External), add scopes `openid`, `email`, `profile`, add test users, then publish for production.
2. Create **OAuth 2.0 Client IDs**:
   - **Web application:** Authorized JavaScript origins `https://app.salonstudio.space`; Authorized redirect URIs `https://app.salonstudio.space` (or `.../oauth2callback` per Expo AuthSession web config).
   - **iOS:** bundle ID matching `app.json` `ios.bundleIdentifier`.
   - **Android:** package name matching `app.json` `android.package` + SHA-1 from EAS credential (`eas credentials`).
3. Put the Web client ID in `EXPO_PUBLIC_GOOGLE_CLIENT_ID_WEB` and pass the server-verified audience `GOOGLE_CLIENT_ID` to the backend (usually the Web client ID when using ID tokens from all platforms, or platform-specific audiences whitelisted server-side).

---

## 6. Native Builds (EAS)

```bash
eas login
eas build:configure
eas build --platform ios --profile production
eas build --platform android --profile production
eas submit --platform ios --latest
eas submit --platform android --latest
```
`eas.json` profiles: `development` (dev client), `preview` (internal distribution), `production` (autoIncrement, store credentials). Set `EXPO_PUBLIC_API_BASE_URL` via EAS env vars / build-time env.

---

## 7. Rollback & Monitoring

- **Web:** Vercel deployment history → instant rollback to previous production deployment.
- **Backend:** keep previous container image / deploy tag ready; migrations must be backward-compatible (additive) so rollback does not break the schema.
- **Monitoring:** uptime check on `https://app.salonstudio.space` and `https://api.salonstudio.space/health` every 60 s; Sentry for JS/native errors with phone-PII scrubbing; alerts on 5xx > 1%, Google auth failure spike, booking failure spike.
- **Smoke tests post-deploy:**
  1. Login with valid Google + name + phone → lands on Home.
  2. Nearby salons show within 2 km with quick slots.
  3. Select service + slot + Confirm → booking appears in SalonStudio admin `/appointments`.
  4. Bookings tab shows the new booking under Current; older visits under History.
  5. Sign out → returns to Login; back button cannot reach Home.
