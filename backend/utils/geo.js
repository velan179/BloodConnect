const EARTH_RADIUS_KM = 6371;

function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Calculate great-circle distance in kilometers between two [longitude, latitude] points.
 */
export function calculateDistanceKm(coordsA, coordsB) {
  if (!Array.isArray(coordsA) || !Array.isArray(coordsB)) return null;
  const [lng1, lat1] = coordsA;
  const [lng2, lat2] = coordsB;

  if (
    typeof lng1 !== 'number' ||
    typeof lat1 !== 'number' ||
    typeof lng2 !== 'number' ||
    typeof lat2 !== 'number'
  ) {
    return null;
  }

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((EARTH_RADIUS_KM * c).toFixed(2));
}

/**
 * Privacy-preserving approximate distance bucket/rounding.
 * Rounds to nearest 0.5 km (with a minimum of 0.5 km) so exact donor coordinates are never leaked.
 */
export function toApproximateDistanceKm(exactDistanceKm) {
  if (typeof exactDistanceKm !== 'number' || Number.isNaN(exactDistanceKm)) {
    return null;
  }
  const rounded = Math.ceil(exactDistanceKm * 2) / 2;
  return Math.max(0.5, Number(rounded.toFixed(1)));
}

/**
 * Jitter coordinates slightly (~400m) for aggregate map markers when displaying approximate donor zones
 * to receivers, protecting exact home addresses while keeping map visualization useful.
 */
export function getApproximateZonePoint(coords, seedString = '') {
  if (!Array.isArray(coords) || coords.length !== 2) return null;
  const [lng, lat] = coords;
  let hash = 0;
  for (let i = 0; i < seedString.length; i += 1) {
    hash = (hash * 31 + seedString.charCodeAt(i)) % 10000;
  }
  const angle = ((hash % 360) * Math.PI) / 180;
  const offsetDeg = 0.004; // ~400m privacy radius
  return [
    Number((lng + Math.cos(angle) * offsetDeg).toFixed(4)),
    Number((lat + Math.sin(angle) * offsetDeg).toFixed(4)),
  ];
}
