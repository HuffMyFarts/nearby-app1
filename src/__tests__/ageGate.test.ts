import { calculateAge, isOldEnough, MIN_AGE } from "@/lib/ageGate";

describe("calculateAge", () => {
  it("returns 18 when the 18th birthday is today", () => {
    const today = new Date();
    const dob = new Date(today.getFullYear() - 18, today.getMonth(), today.getDate());
    expect(calculateAge(dob)).toBe(18);
  });

  it("returns 17 when 18th birthday is tomorrow", () => {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dob = new Date(today.getFullYear() - 18, tomorrow.getMonth(), tomorrow.getDate());
    expect(calculateAge(dob)).toBe(17);
  });

  it("returns 18 when the 18th birthday was yesterday", () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const dob = new Date(today.getFullYear() - 18, yesterday.getMonth(), yesterday.getDate());
    expect(calculateAge(dob)).toBe(18);
  });

  it("handles year-boundary correctly (birthday in January, today in December)", () => {
    const today = new Date();
    const dob = new Date(today.getFullYear() - 25, 0, 15); // Jan 15, 25 years ago
    const age = calculateAge(dob);
    const expectedAge = today.getMonth() > 0 || today.getDate() >= 15 ? 25 : 24;
    expect(age).toBe(expectedAge);
  });

  it("returns correct age for a typical 30-year-old", () => {
    const today = new Date();
    const dob = new Date(today.getFullYear() - 30, today.getMonth(), today.getDate());
    expect(calculateAge(dob)).toBe(30);
  });
});

describe("isOldEnough", () => {
  it("returns true when user is exactly 18", () => {
    const today = new Date();
    const dob = new Date(today.getFullYear() - MIN_AGE, today.getMonth(), today.getDate());
    expect(isOldEnough(dob)).toBe(true);
  });

  it("returns true when user is 21", () => {
    const today = new Date();
    const dob = new Date(today.getFullYear() - 21, today.getMonth(), today.getDate());
    expect(isOldEnough(dob)).toBe(true);
  });

  it("returns false when user is 17", () => {
    const today = new Date();
    const dob = new Date(today.getFullYear() - 17, today.getMonth(), today.getDate());
    expect(isOldEnough(dob)).toBe(false);
  });

  it("returns false when user is 1 day short of 18", () => {
    const today = new Date();
    const birthday18 = new Date(today);
    birthday18.setDate(birthday18.getDate() + 1);
    const dob = new Date(today.getFullYear() - 18, birthday18.getMonth(), birthday18.getDate());
    expect(isOldEnough(dob)).toBe(false);
  });
});
