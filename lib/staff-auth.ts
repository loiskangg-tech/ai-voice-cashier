/**
 * Staff auth - simple session-based check.
 * STAFF_AUTH_KEY is set in sessionStorage after successful 6-digit code verification.
 */

export const STAFF_AUTH_KEY = "lois-latte-staff-auth";

export function isStaffAuthenticated(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(STAFF_AUTH_KEY) === "true";
}

export function setStaffAuthenticated(): void {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(STAFF_AUTH_KEY, "true");
}

export function clearStaffAuth(): void {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(STAFF_AUTH_KEY);
}
