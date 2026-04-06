/**
 * Location utilities — rounding and distance helpers.
 *
 * Privacy note: coordinates are rounded to a ~0.5-mile grid before storage
 * so an exact address cannot be derived from the stored value.
 */

// ~0.5 mile ≈ 0.007° at the equator.  Using 0.008° gives a safe ~0.55-mile
// grid step that holds across mid-latitudes.
const GRID_STEP = 0.008;

/**
 * Round a coordinate (lat or lng) to the nearest grid step.
 * This produces ~0.5-mile precision — enough for "nearby" features
 * without revealing a precise address.
 */
export function roundCoord(coord: number): number {
  return Math.round(coord / GRID_STEP) * GRID_STEP;
}

/**
 * Return a privacy-safe {lat, lng} pair rounded to ~0.5-mile precision.
 */
export function coarsenLocation(lat: number, lng: number): { lat: number; lng: number } {
  return { lat: roundCoord(lat), lng: roundCoord(lng) };
}

/**
 * Haversine distance between two lat/lng points, in miles.
 * Good enough for distances up to a few hundred miles.
 */
export function distanceMiles(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const R = 3958.8; // Earth radius in miles
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
