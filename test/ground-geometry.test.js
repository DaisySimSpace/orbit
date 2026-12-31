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

// Both coarse samples can be below the threshold even for a real pass.
test.each([
  [-15000, 15000], [-2500, 27500], [-27500, 32500], [-73000, 87000],
])('R-06: ISS above 74 degrees between samples from %i to %i ms', (left, right) => {
  const args = [iss, station, overhead + left, overhead + right, 74];
  const passes = api.findTransits(...args);
  expect(passes).toHaveLength(1);
  const [pass] = passes;
  for (const [time, sign] of [[pass.start, 1], [pass.end, -1]]) {
    expect((lookAngles(iss, station, time - 10).elevation - 74) * sign).toBeLessThan(0);
    expect((lookAngles(iss, station, time + 10).elevation - 74) * sign).toBeGreaterThan(0);
  }
  expect(pass.maxElevation).toBeCloseTo(74.478995, 5);
  expect(Math.abs(pass.apexTime - overhead - 2507)).toBeLessThan(5);
  expect(api.findTransitsDebug(...args).transits).toEqual(passes);
});

test.each([[-15000, 15000], [-42000, 48000], [-26000, 34000], [-34000, 26000]])(
  'R-09: a grazing GEO dip splits a visible interval from %i to %i ms', (left, right) => {
    const center = Date.parse('2026-04-21T22:45:17.207Z');
    const site = [60, 75.83166737, 0];
    const args = [geo, site, center + left, center + right];
    const windows = api.groundVisibilityWindows(...args);
    expect(windows).toHaveLength(2);
    expect(windows[0][0]).toBe(center + left);
    expect(windows[1][1]).toBe(center + right);
    for (const dt of [-10000, -5000, 0, 5000, 10000]) {
      const time = center + dt;
      expect(windows.some(([s, e]) => s <= time && time < e))
        .toBe(lookAngles(geo, site, time).elevation >= 0);
    }
    expect(api.findTransits(...args, 0).map(p => [p.start, p.end])).toEqual(windows);
    expect(api.transitSegment(...args)).toMatchObject({ start: windows[0][0], end: windows[0][1] });
    expect(api.findTransitsDebug(...args, 0, 1).transits).toEqual([api.transitSegment(...args)]);
    expect(api.visibilityWindows(geo, [60, 75.832, 0], args[2], args[3]))
      .toEqual([[args[2], args[3]]]);
  },
);

test('R-06: debug maximum includes a peak between diagnostic samples', () => {
  const args = [iss, station, overhead - 15000, overhead + 15000];
  const { transits, diagnostics } = api.findTransitsDebug(...args, 74);
  expect(diagnostics.sampledPoints).toBe(1);
  expect(diagnostics.maxElevationInWindow).toBe(transits[0].maxElevation);
  const noPass = api.findTransitsDebug(...args, 75);
  expect(noPass.transits).toEqual([]);
  expect(noPass.diagnostics.maxElevationInWindow).toBe(transits[0].maxElevation);
});

test('R-06: an off-center subsecond pass survives and a near miss stays empty', () => {
  const args = [iss, station, overhead - 25000, overhead + 5000];
  const passes = api.findTransits(...args, 74.478);
  expect(passes).toHaveLength(1);
  expect(passes[0].duration).toBeGreaterThan(300);
  expect(passes[0].duration).toBeLessThan(400);
  expect(passes[0].maxElevation).toBeGreaterThan(74.478);
  expect(api.findTransits(...args, 74.48)).toEqual([]);
});

test('R-06: a grazing horizon pass is visible through all ground search paths', () => {
  const site = [43.75, 116.4074, 0.05];
  const center = overhead + 77787700;
  const args = [iss, site, center - 70000, center + 80000];
  const windows = api.groundVisibilityWindows(...args);
  expect(windows).toHaveLength(1);
  const [[rise, set]] = windows;
  expect(api.transitSegment(...args)).toMatchObject({ start: rise, end: set });
  expect(api.findTransits(...args, 0, 1)).toEqual([api.transitSegment(...args)]);
  expect(lookAngles(iss, site, rise - 10).elevation).toBeLessThan(0);
  expect(lookAngles(iss, site, rise + 10).elevation).toBeGreaterThan(0);
  expect(lookAngles(iss, site, set - 10).elevation).toBeGreaterThan(0);
  expect(lookAngles(iss, site, set + 10).elevation).toBeLessThan(0);
  expect(api.visibilityWindows(iss, [43.755, 116.4074, 0.05], args[2], args[3])).toEqual([]);
});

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
