const api = require('../jspredict-dc');
const { iss, geo, station, start } = require('./orbits');

// The checksum is valid, but the high mean motion puts this synthetic orbit inside Earth.
const failed = iss.replace('15.50271675444747', '17.50271675444749');

test.each([
  'findTransits', 'transits', 'transitSegment', 'findTransitsDebug',
  'visibilityWindows', 'groundVisibilityWindows', 'satelliteVisibilityWindows',
])('R-11: %s distinguishes propagation failure from an empty search', name => {
  expect(api.observeAt(failed, station, start)).toBeNull();
  const second = name === 'satelliteVisibilityWindows' ? geo : station;
  expect(() => api[name](failed, second, start, start + 60000)).toThrow(/propagation failed/i);
});

test('R-11: zero pass limit still reports a failed diagnostic sample', () => {
  expect(api.findTransits(failed, station, start, start + 60000, 0, 0)).toEqual([]);
  expect(() => api.findTransitsDebug(failed, station, start, start + 60000, 0, 0))
    .toThrow(/propagation failed/i);
});

test('R-11: a successful search below the horizon remains empty', () => {
  const args = [geo, [0, 0, 0], start, start + 60000];
  expect(api.findTransits(...args)).toEqual([]);
  expect(api.transitSegment(...args)).toBeNull();
  expect(api.findTransitsDebug(...args).diagnostics.terminationReason).toBe('noTransitPredicted');
});
