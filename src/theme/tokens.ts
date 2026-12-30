/**
 * SalonApp theme tokens — inherited from SalonDesk admin (_variables.scss spec §2)
 * Single source of truth for colours, spacing, typography, radius, elevation.
 */

export const colors = {
  // Brand / primary
  primary: "#7652BE",
  primaryHover: "#6242A5",
  primaryStrong: "#7331B6",
  primaryVivid: "#A22EF5",
  primarySoft: "#EEE8FC",
  primaryLavender: "#EFEAF9",
  primaryPale: "#F5F2FE",

  // Surfaces & background
  background: "#F8F9FC",
  surface: "#FFFFFF",
  surfaceMuted: "#F8F5FC",
  surfaceSubtle: "#FBFAFE",
  surfaceLavender: "#F6F2FE",

  // Text
  foreground: "#182033",
  muted: "#596579",
  textMuted: "#667085",
  textInverse: "#FFFFFF",
  textLink: "#7652BE",

  // Borders
  border: "#E2E6EF",
  borderSoft: "#EEEAF7",
  borderStrong: "#D1D7E3",

  // Semantic
  successSoft: "#DCFCE7",
  successText: "#15803D",
  warningSoft: "#FEF3C7",
  warningText: "#B45309",
  errorSoft: "#FEE2E2",
  errorText: "#B91C1C",
  infoSoft: "#DBEAFE",
  infoText: "#1D4ED8",

  // Category colours (used for status chips)
  categoryHair: "#7652BE",
  categorySkin: "#2563EB",
  categorySpa: "#14B8A6",
  categoryNail: "#EC4899",
  categoryGrooming: "#F59E0B",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  control: 8,
  card: 12,
  sheet: 16,
  pill: 999,
} as const;

export const touchTarget = 44;

export const fontSize = {
  caption: 13,
  label: 14,
  body: 15,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
} as const;

export const fontWeight = {
  regular: 400,
  medium: 500,
  semibold: 600,
  bold: 700,
  extraBold: 800,
} as const;

export const lineHeight = {
  tight: 1.25,
  normal: 1.5,
  relaxed: 1.625,
} as const;

export const shadow = {
  card:
    "0 1px 2px rgba(24, 32, 51, 0.04), 0 4px 12px rgba(24, 32, 51, 0.05)",
  overlay: "0 8px 24px rgba(24, 32, 51, 0.12)",
} as const;

export const breakpoints = {
  mobile: 360,
  tablet: 768,
  laptop: 1024,
  desktop: 1440,
} as const;
