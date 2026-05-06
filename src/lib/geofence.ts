// Geofencing utilities — compute distance from a GPS point to a route polyline
// Uses Haversine for accurate metric distances on Earth's surface.

const EARTH_RADIUS_M = 6_371_000;

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Great-circle distance between two [lat, lng] points in meters. */
export const haversineMeters = (
  a: [number, number],
  b: [number, number]
): number => {
  const [lat1, lng1] = a;
  const [lat2, lng2] = b;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * sinDLng * sinDLng;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
};

/**
 * Distance (meters) from point P to segment AB on a flat local plane.
 * For city-scale distances (<10 km), the equirectangular approximation
 * is accurate to <1 m and far cheaper than per-segment Haversine.
 */
const pointToSegmentMeters = (
  p: [number, number],
  a: [number, number],
  b: [number, number]
): number => {
  // Project lat/lng to local meters using midpoint latitude
  const midLat = (a[0] + b[0]) / 2;
  const mPerDegLat = 111_320;
  const mPerDegLng = 111_320 * Math.cos(toRad(midLat));

  const px = (p[1] - a[1]) * mPerDegLng;
  const py = (p[0] - a[0]) * mPerDegLat;
  const bx = (b[1] - a[1]) * mPerDegLng;
  const by = (b[0] - a[0]) * mPerDegLat;

  const lenSq = bx * bx + by * by;
  if (lenSq === 0) return Math.hypot(px, py);

  let t = (px * bx + py * by) / lenSq;
  t = Math.max(0, Math.min(1, t));

  const dx = px - t * bx;
  const dy = py - t * by;
  return Math.hypot(dx, dy);
};

/** Minimum distance (meters) from a point to any segment of the polyline. */
export const distanceToPolylineMeters = (
  point: [number, number],
  polyline: [number, number][]
): number => {
  if (polyline.length === 0) return Infinity;
  if (polyline.length === 1) return haversineMeters(point, polyline[0]);

  let min = Infinity;
  for (let i = 0; i < polyline.length - 1; i++) {
    const d = pointToSegmentMeters(point, polyline[i], polyline[i + 1]);
    if (d < min) min = d;
  }
  return min;
};

/** Returns true when the point is outside the buffer corridor around the route. */
export const isOutsideCorridor = (
  point: [number, number],
  polyline: [number, number][],
  bufferMeters: number
): boolean => distanceToPolylineMeters(point, polyline) > bufferMeters;
