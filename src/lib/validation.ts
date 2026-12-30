/**
 * Client-side validation helpers for SalonApp.
 * Phone numbers are Indian mobiles: 10 digits starting with 6-9.
 */

export function validateFullName(name: string): string | null {
  const trimmed = (name || "").trim();
  if (!trimmed) return "Enter your full name.";
  if (trimmed.length > 120) return "Full name is too long (max 120 characters).";
  return null;
}

export function normalizeIndianPhone(phone: string): string {
  return (phone || "")
    .replace(/\s/g, "")
    .replace(/-/g, "")
    .replace(/\(/g, "")
    .replace(/\)/g, "")
    .replace(/^\+91/, "")
    .replace(/^91/, "");
}

export function validatePhone(phone: string): string | null {
  const normalized = normalizeIndianPhone(phone);
  if (!/^[6-9]\d{9}$/.test(normalized)) {
    return "Enter a valid 10-digit mobile number.";
  }
  return null;
}

export function validateCoordinates(lat: number, lng: number): string | null {
  if (typeof lat !== "number" || !Number.isFinite(lat) || lat < -90 || lat > 90) {
    return "Invalid latitude.";
  }
  if (typeof lng !== "number" || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    return "Invalid longitude.";
  }
  return null;
}

export function clampRadius(radiusMeters: number): number {
  return Math.min(Math.max(radiusMeters, 500), 10000);
}
