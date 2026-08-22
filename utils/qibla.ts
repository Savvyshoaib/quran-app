const KAABA_LAT = 21.4225;
const KAABA_LON = 39.8262;

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function toDeg(rad: number): number {
  return (rad * 180) / Math.PI;
}

/** Great-circle initial bearing from a point to the Kaaba, in degrees from true north. */
export function getQiblaBearing(latitude: number, longitude: number): number {
  const lat1 = toRad(latitude);
  const lat2 = toRad(KAABA_LAT);
  const deltaLon = toRad(KAABA_LON - longitude);

  const y = Math.sin(deltaLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLon);

  const bearing = toDeg(Math.atan2(y, x));
  return (bearing + 360) % 360;
}

export function shortestRotation(target: number, current: number): number {
  let diff = (target - current) % 360;
  if (diff < -180) diff += 360;
  if (diff > 180) diff -= 360;
  return diff;
}

/** Great-circle distance from a point to the Kaaba, in kilometers (haversine). */
export function getDistanceToKaabaKm(latitude: number, longitude: number): number {
  const earthRadiusKm = 6371;
  const lat1 = toRad(latitude);
  const lat2 = toRad(KAABA_LAT);
  const deltaLat = toRad(KAABA_LAT - latitude);
  const deltaLon = toRad(KAABA_LON - longitude);

  const a =
    Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
}

/**
 * Exponential moving average over a circular (0-360) value, so smoothing
 * doesn't glitch when the heading wraps past 0/360.
 */
export function smoothHeading(previous: number, next: number, alpha: number): number {
  const delta = shortestRotation(next, previous);
  return (previous + delta * alpha + 360) % 360;
}

/**
 * Compass heading from magnetometer axes while the phone is held upright
 * or roughly flat. 0° is magnetic north along the top of the device.
 */
export function headingFromMagnetometer(x: number, y: number): number {
  const heading = (Math.atan2(x, y) * 180) / Math.PI;
  return (heading + 360) % 360;
}

/** Tilt-aware heading: flat uses X/Y, upright portrait uses X/Z. */
export function headingFromSensors(
  mx: number,
  my: number,
  mz: number,
  ax: number,
  ay: number,
  az: number
): number {
  if (Math.abs(az) > Math.abs(ay)) {
    return headingFromMagnetometer(mx, my);
  }
  return headingFromMagnetometer(-mx, mz);
}
