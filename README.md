# salon-app

End-user mobile app for SalonDesk / SalonStudio — find nearby salons, check live availability, and book appointments.

- **Stack:** React Native (Expo SDK, TypeScript) + `react-native-web` for web
- **Web deployment:** Vercel static export → `https://app.salonstudio.space`
- **API:** `https://api.salonstudio.space/api/v1` (same backend + same PostgreSQL database as the SalonDesk management app)
- **Repository:** `https://github.com/mayankdobriyal1920/salon-app.git`

## Product scope (v1)

| # | Capability | Notes |
|---|------------|-------|
| 1 | Google sign-in with **Full name** + **Phone number** | Only login path. No email/password login, no manual signup button. |
| 2 | Nearby salons (mostly ≤ 2 km) with available time slots | Location permission + PostGIS radius query on `salons.location` |
| 3 | Service selection + appointment booking | Reuses `app_users`, `appointments`, `appointment_services` |
| 4 | Current appointment + past visit history | Read-only history tied to the logged-in customer |

Everything else (wallet, payments, loyalty, reviews, chat, marketing, staff management) is **out of scope** for v1.

## Documentation

| File | Purpose |
|------|---------|
| [docs/SPECIFICATION.md](docs/SPECIFICATION.md) | Complete product specification, flows, data & design contract |
| [docs/REQUIREMENTS.md](docs/REQUIREMENTS.md) | Functional + non-functional requirements with acceptance criteria |
| [docs/API_CONTRACT.md](docs/API_CONTRACT.md) | Exact endpoint contracts to add on `api.salonstudio.space` |
| [docs/UI_UX.md](docs/UI_UX.md) | Screen-by-screen UI, components, tokens matching SalonDesk |
| [docs/TASKS.md](docs/TASKS.md) | 100% production-ready task breakdown with DoD & phases |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Vercel web deploy, native builds, DNS, env & monitoring |
| [docs/TESTING_CHECKLIST.md](docs/TESTING_CHECKLIST.md) | QA matrix, devices, release gates |

## Status

Documentation phase — implementation begins after spec sign-off.
# salon-app
