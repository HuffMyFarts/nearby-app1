import { roundCoord, coarsenLocation, distanceMiles } from "@/lib/location";

describe("roundCoord", () => {
  it("rounds to the nearest 0.008 grid step", () => {
    expect(roundCoord(0)).toBe(0);
    expect(roundCoord(0.004)).toBeCloseTo(0.008, 6); // 0.004/0.008 = 0.5 → Math.round rounds up to 1 → 0.008
    expect(roundCoord(0.005)).toBeCloseTo(0.008, 6);
    expect(roundCoord(37.7749)).toBeCloseTo(
      Math.round(37.7749 / 0.008) * 0.008,
      6
    );
  });

  it("works for negative coordinates", () => {
    expect(roundCoord(-122.4194)).toBeCloseTo(
      Math.round(-122.4194 / 0.008) * 0.008,
      6
    );
  });
});

describe("coarsenLocation", () => {
  it("rounds both lat and lng", () => {
    const { lat, lng } = coarsenLocation(37.7749, -122.4194);
    const expectedLat = Math.round(37.7749 / 0.008) * 0.008;
    const expectedLng = Math.round(-122.4194 / 0.008) * 0.008;
    expect(lat).toBeCloseTo(expectedLat, 6);
    expect(lng).toBeCloseTo(expectedLng, 6);
  });

  it("reduces precision to less than 0.008 degrees of lat from true position", () => {
    // After rounding, the error in each axis should be ≤ 0.004°
    const { lat, lng } = coarsenLocation(51.5074, -0.1278);
    expect(Math.abs(lat - 51.5074)).toBeLessThanOrEqual(0.008 / 2 + 1e-9);
    expect(Math.abs(lng - -0.1278)).toBeLessThanOrEqual(0.008 / 2 + 1e-9);
  });
});

describe("distanceMiles", () => {
  it("returns 0 for the same point", () => {
    expect(distanceMiles(40, -74, 40, -74)).toBeCloseTo(0, 5);
  });

  it("calculates approximate distance between NYC and LA", () => {
    // ~2,445 miles
    const d = distanceMiles(40.7128, -74.006, 34.0522, -118.2437);
    expect(d).toBeGreaterThan(2400);
    expect(d).toBeLessThan(2500);
  });

  it("calculates a short distance of ~1 mile correctly", () => {
    // Moving ~1 mile north from (40, -74): 1 mile ≈ 0.01449°
    const d = distanceMiles(40, -74, 40.01449, -74);
    expect(d).toBeCloseTo(1, 1);
  });

  it("is symmetric", () => {
    const d1 = distanceMiles(40.7128, -74.006, 48.8566, 2.3522);
    const d2 = distanceMiles(48.8566, 2.3522, 40.7128, -74.006);
    expect(d1).toBeCloseTo(d2, 5);
  });
});
