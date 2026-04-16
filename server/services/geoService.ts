/**
 * Geo-fencing service using the Haversine formula
 */

const EARTH_RADIUS_METERS = 6371000;

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate distance between two GPS coordinates using the Haversine formula.
 * @returns distance in meters
 */
export function haversineDistance(
  lat1: number, lng1: number,
  lat2: number, lng2: number
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

/**
 * Check if a user's location is within the allowed radius of an activity.
 */
export function isWithinRadius(
  userLat: number, userLng: number,
  activityLat: number, activityLng: number,
  radiusMeters: number
): boolean {
  const distance = haversineDistance(userLat, userLng, activityLat, activityLng);
  return distance <= radiusMeters;
}
