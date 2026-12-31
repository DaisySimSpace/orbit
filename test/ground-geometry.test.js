const api = require('../jspredict-dc');
const { geo, iss, station, start, overhead } = require('./orbits');

// Use only the TEME position from the SDK. Reconstruct GMST, WGS84
// station coordinates and the local ENU projection independently.
function lookAngles(source, observer, time) {
  const { x, y, z } = api.observeAt(source, undefined, time).eci.position;
  const rad = Math.PI / 180;
  const d = time / 86400000 - 10957.5;
  const t = d / 36525;
  const theta = (280.46061837 + 360.98564736629 * d + 0.000387933 * t ** 2 - t ** 3 / 38710000) * rad;
  const [lat, lon, h] = observer;
  const phi = lat * rad;
  const lambda = lon * rad;
  const e2 = 1 - (1 - 1 / 298.257223563) ** 2;
  const n = 6378.137 / Math.sqrt(1 - e2 * Math.sin(phi) ** 2);
  const rho = (n + h) * Math.cos(phi);
  const dx = x * Math.cos(theta) + y * Math.sin(theta) - rho * Math.cos(lambda);
  const dy = y * Math.cos(theta) - x * Math.sin(theta) - rho * Math.sin(lambda);
  const dz = z - (n * (1 - e2) + h) * Math.sin(phi);
  const east = dy * Math.cos(lambda) - dx * Math.sin(lambda);
  const horizontal = dx * Math.cos(lambda) + dy * Math.sin(lambda);
  const north = dz * Math.cos(phi) - horizontal * Math.sin(phi);
  const up = dz * Math.sin(phi) + horizontal * Math.cos(phi);
  return {
    elevation: Math.atan2(up, Math.hypot(east, north)) / rad,
    azimuth: (Math.atan2(east, north) / rad + 360) % 360,
    rangeSat: Math.hypot(dx, dy, dz),
  };
}

test.each([[0, false], [-90, false], [90, true], [180, true]])(
  'BUG-01: GEO visibility follows local horizon at longitude %i',
  (longitude, visible) => {
    const observer = [0, longitude, 0];
    const end = start + 3600000;
    for (const time of [start, start + 1800000, end]) {
      const reference = lookAngles(geo, observer, time);
      const actual = api.observeAt(geo, observer, time);
      expect(reference.elevation > 0).toBe(visible);
      expect(actual.elevation).toBeCloseTo(reference.elevation, 5);
      expect(actual.azimuth).toBeCloseTo(reference.azimuth, 5);
      expect(actual.rangeSat).toBeCloseTo(reference.rangeSat, 3);
    }
    expect(api.groundVisibilityWindows(geo, observer, start, end)).toEqual(visible ? [[start, end]] : []);
  },
);

test('BUG-01: LEO crossings bracket independent ENU sign changes and clip at the query boundary', () => {
  const expected = lookAngles(iss, station, overhead);
  const actual = api.observeAt(iss, station, overhead);
  expect(actual.elevation).toBeCloseTo(expected.elevation, 5);
  expect(actual.rangeSat).toBeCloseTo(expected.rangeSat, 3);
  const windows = api.visibilityWindows(iss, station, overhead - 600000, overhead + 600000);
  expect(windows).toHaveLength(1);
  const [[rise, set]] = windows;
  for (const [time, sign] of [[rise, 1], [set, -1]]) {
    expect(lookAngles(iss, station, time - 250).elevation * sign).toBeLessThan(0);
    expect(lookAngles(iss, station, time + 250).elevation * sign).toBeGreaterThan(0);
  }
  expect(api.visibilityWindows(iss, station, overhead, overhead + 30000))
    .toEqual([[overhead, overhead + 30000]]);
});
