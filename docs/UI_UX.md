# SalonApp — UI / UX Specification

Visual language is inherited from **SalonStudio admin** (`salon/frontend/src/styles/_variables.scss`). This document defines exact layout, components, spacing, states, and responsive behaviour so the mobile app feels like the same product.

---

## 1. Design Tokens (`src/theme/tokens.ts`)

```ts
export const colors = {
  primary: '#7652BE',
  primaryHover: '#6242A5',
  primaryStrong: '#7331B6',
  primaryVivid: '#A22EF5',
  primarySoft: '#EEE8FC',
  primaryLavender: '#EFEAF9',
  primaryPale: '#F5F2FE',
  background: '#F8F9FC',
  surface: '#FFFFFF',
  surfaceMuted: '#F8F5FC',
  foreground: '#182033',
  muted: '#596579',
  textMuted: '#667085',
  textInverse: '#FFFFFF',
  border: '#E2E6EF',
  borderSoft: '#EEEAF7',
  successSoft: '#DCFCE7', successText: '#15803D',
  warningSoft: '#FEF3C7', warningText: '#B45309',
  errorSoft: '#FEE2E2', errorText: '#B91C1C',
  infoSoft: '#DBEAFE', infoText: '#1D4ED8',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };
export const radius = { control: 8, card: 12, sheet: 16, pill: 999 };
export const touchTarget = 44;
```

**Typography:** `Inter` + `Noto Sans Devanagari` (via `expo-font` / `@fontsource` on web).
| Style | Size | Weight | Usage |
|-------|------|--------|-------|
| `titleLg` | 28 px | 800 | Login headline |
| `title` | 24 px | 800 | Screen titles |
| `section` | 20 px | 800 | Section headers |
| `body` | 15 px | 400 | Primary text |
| `label` | 14 px | 600 | Field labels, chips |
| `caption` | 13 px | 500 | Secondary text (minimum readable) |
| `badge` | 12–13 px | 700 | Status pills only |

**Shadows (web):** `card: 0 1px 2px rgba(24,32,51,.04), 0 4px 12px rgba(24,32,51,.05)`, `overlay: 0 8px 24px rgba(24,32,51,.12)`. Native uses elevation + subtle border.

---

## 2. Global Layout & Responsive Rules

- Safe-area aware (`react-native-safe-area-context`); no content under status bar / home indicator.
- Max content width on web/tablet `560 px` centred (phone-like column) so the mobile UI stays consistent at 1440 px.
- **Minimum supported width: 320 px.** No horizontal page scrolling ever.
- Horizontal scrolling is allowed **only** inside: time-slot chip rows, date strips, status filter chips.
- Body text ≥ 14 px, secondary ≥ 13 px — never shrink fonts to fit; use wrapping or scroll instead.
- All interactive elements ≥ 44 × 44 px touch target.
- Modals / bottom sheets used for previews on small screens (matching the admin's modal pattern).
- Keyboard avoiding view on Login and Booking confirm; inputs use `fontSize: 16` on iOS to prevent auto-zoom.
- Skeleton loaders for every async list; pull-to-refresh on Home and Bookings.

---

## 3. Component Inventory

| Component | Props / Responsibility |
|-----------|------------------------|
| `AppButton` | `variant: primary \| secondary \| ghost`, `loading`, `disabled`, icon, 44 px min height |
| `Field` | Label + input + inline error + required marker |
| `PhoneInput` | `+91` prefix, digit normalization, inline validation |
| `GoogleButton` | Google "G" mark + "Continue with Google", loading state |
| `StatusChip` | `confirmed \| waiting \| completed \| cancelled \| no-show` mapped to admin colours & labels |
| `SalonCard` | Logo/initial tile, name, address, distance, open badge, starting price, next available, quick slot chips |
| `SlotChip` | Time label, selected state (`primaryStrong`), disabled state ("Booked") |
| `ServiceRow` | Name, duration, price, select toggle, quantity stepper (if multi) |
| `SummaryBar` | Sticky bottom bar: service count · total duration · total price · CTA |
| `BookingCard` | Salon, date/time, services, amount, status chip |
| `PreviewModal` | Bottom sheet on phone / centred modal on tablet+, scrollable body, fixed header with X close (1.25 em / 20 px) and footer Close button |
| `EmptyState` | Icon, heading, description, up to 2 actions |
| `Skeleton` | Card / list / chip shimmers |
| `Toast` | Error/success feedback, max-width 92%, wraps on small screens |

---

## 4. Screen Specifications

### 4.1 Login — `/login`
```
┌─────────────────────────────────────────┐
│        [purple scissors mark]           │  80 px top spacing
│           SalonApp                      │  28 px / 800
│  Book your next salon visit near you    │  14 px / muted
│                                         │
│  Full name *                            │  14 px / 600 label
│  ┌───────────────────────────────────┐  │  48 px height, radius 8
│  │ Amit Sharma                       │  │
│  └───────────────────────────────────┘  │
│  Full name is required                  │  13 px / errorText (on error)
│                                         │
│  Phone number *                         │
│  ┌──────┬────────────────────────────┐  │
│  │ +91  │ 98765 43210                │  │
│  └──────┴────────────────────────────┘  │
│                                         │
│  ┌───────────────────────────────────┐  │  52 px, primaryStrong gradient
│  │ [G]  Continue with Google         │  │
│  └───────────────────────────────────┘  │
│                                         │
│  We use your name and phone to match    │  13 px / muted
│  your salon bookings.                   │
└─────────────────────────────────────────┘
```
- **No** other buttons, links, or signup affordances.
- Validation errors appear inline and prevent OAuth from launching.
- Google profile name prefills the name field but stays editable.

### 4.2 Home — `/`
```
┌─────────────────────────────────────────┐
│  📍 Near Indiranagar ▾         [AS]     │  sticky top bar
├─────────────────────────────────────────┤
│  Salons near you                        │  24 px / 800
│  Within 2 km · available today          │  14 px / muted
│  [ 2 km ]  [ 5 km ]  [ 10 km ]          │  segmented chips (2 km active)
│                                         │
│  ┌─ Upcoming ─────────────────────────┐ │  only when upcoming exists
│  │ Today, 4:00 PM · Elite Salon    ›  │ │  primarySoft tint
│  └────────────────────────────────────┘ │
│                                         │
│  ┌────────────────────────────────────┐ │
│  │ [logo] Elite Unisex Salon   0.8 km │ │
│  │ 12 MG Road, Indiranagar            │ │
│  │ ● Open till 7:30 PM   From ₹399    │ │
│  │ Next: 11:30 AM                     │ │
│  │ [11:30] [12:00] [13:30] [15:00] →  │ │  horizontal scroll chips
│  └────────────────────────────────────┘ │
│  ... more salon cards ...                │
├─────────────────────────────────────────┤
│   Home        Bookings       Profile    │  bottom tabs
└─────────────────────────────────────────┘
```
- Cards use `surface`, `border`, `radius.card`, `shadow.card`, 16 px internal padding, 12 px gap.
- Distance shown in km with one decimal (< 1 km) or rounded km (≥ 1 km).
- Tapping a quick slot chip opens Booking with date + slot preselected.

### 4.3 Book Appointment — `/salon/:id/book`
- Sticky salon header (logo, name, address, distance).
- **Services section:** "Select services" + multi-select rows; active selection shows `primarySoft` background and `primary` border; bottom sticky `SummaryBar` with total and **Continue to time**.
- **Date & time section:** horizontally scrollable 7-day strip (day name + date, selected = `primaryStrong`), then a 2-column (phone) / 4-column (tablet) grid of 44 px slot buttons; disabled slots greyed with strike or "Booked".
- **Confirm:** on phones opens a **bottom sheet modal** (on tablet+ centred modal) showing full summary + **Confirm Booking**. Fixed header with X close icon (20 px), scrollable body, fixed footer with Close + Confirm buttons.
- **Success:** confirmation card with check icon, booking ID, status chip `Confirmed`, salon & time, "View my bookings" and "Back to salons".

### 4.4 My Bookings — `/bookings`
- Segmented header: `[ Current ] [ History ]` with counts.
- Current: highlighted next-appointment card + upcoming list; History: grouped by month, newest first.
- Each card: salon name, date & time, service list (comma-joined, wraps), duration, amount, `StatusChip`.
- Tap opens `PreviewModal` with salon address, phone (tap-to-call), full service list, amount, status, notes.
- Empty states for both tabs.

### 4.5 Profile — `/profile`
- Avatar initials tile, full name, phone, "Sign out" secondary button.
- App version + "Powered by SalonStudio" footer caption.

---

## 5. Status Chip Mapping (identical to admin)

| Status | Label | Background | Text |
|--------|-------|------------|------|
| `confirmed` | Confirmed | `#DCFCE7` | `#15803D` |
| `waiting` | Waiting | `#FEF3C7` | `#B45309` |
| `completed` | Completed | `#DBEAFE` | `#1D4ED8` |
| `cancelled` | Cancelled | `#FEE2E2` | `#B91C1C` |
| `no-show` | No-Show | `#FEE2E2` | `#B91C1C` |

---

## 6. Motion & Feedback
- Transitions 120–200 ms `cubic-bezier(0.4, 0, 0.2, 1)`; modal pop/slide 160 ms.
- Respect `prefers-reduced-motion` / `AccessibilityInfo.isReduceMotionEnabled()`.
- Haptic light on slot selection, success on booking confirmation (native only).
- Skeleton shimmer during loads; no layout shift when data arrives.
