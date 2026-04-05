export const AGE_GATE_KEY = "age_gate_passed";
export const AGE_GATE_TIMESTAMP_KEY = "age_gate_passed_at";
export const MIN_AGE = 18;

/**
 * Calculate the age in whole years from a date of birth to today.
 * Uses local calendar so birthday boundaries are respected correctly.
 */
export function calculateAge(dob: Date): number {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

/**
 * Returns true if the given date of birth is old enough (>= MIN_AGE years).
 */
export function isOldEnough(dob: Date): boolean {
  return calculateAge(dob) >= MIN_AGE;
}

/** Mark the age gate as passed in localStorage. */
export function markAgeGatePassed(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(AGE_GATE_KEY, "true");
  localStorage.setItem(AGE_GATE_TIMESTAMP_KEY, new Date().toISOString());
  // Also set a cookie so middleware can read it
  document.cookie = `${AGE_GATE_KEY}=true; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
}

/** Returns true if the age gate has been passed on this device. */
export function hasPassedAgeGate(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(AGE_GATE_KEY) === "true";
}
