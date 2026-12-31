const api = require('../jspredict-dc');
const { iss, geo, station, overhead } = require('./orbits');

test.each([
  'findTransits', 'findTransitsDebug', 'transitSegment',
  'visibilityWindows', 'groundVisibilityWindows', 'satelliteVisibilityWindows',
])('R-05: %s distinguishes missing or unsupported arguments from invalid time values', name => {
  const query = (start, end) =>
    api[name](iss, name === 'satelliteVisibilityWindows' ? geo : station, start, end);
  for (const value of [null, undefined, false, {}]) {
    expect(() => query(value, overhead)).toThrow(TypeError);
    expect(() => query(overhead, value)).toThrow(TypeError);
  }
  for (const value of [NaN, Infinity, -Infinity, new Date(NaN), 9e15, 'not-a-date', '']) {
    expect(() => query(value, overhead)).toThrow(RangeError);
    expect(() => query(overhead, value)).toThrow(/end time/i);
  }
  expect(() => query(overhead, overhead - 1)).toThrow(RangeError);
  expect(query({ valueOf: () => overhead }, overhead + 1000))
    .toEqual(query(overhead, overhead + 1000));
  expect(query(new Date(overhead), new Date(overhead + 1000).toISOString()))
    .toEqual(query(overhead, overhead + 1000));
});

test.each([
  'findTransits', 'findTransitsDebug', 'transitSegment',
  'visibilityWindows', 'groundVisibilityWindows',
])('BUG-03: %s rejects empty, reversed and invalid ranges even during a pass', name => {
  for (const end of [overhead - 60000, overhead, new Date(NaN), NaN]) {
    expect(() => api[name](iss, station, overhead, end)).toThrow(/time|end/i);
  }
  expect(() => api[name](iss, station, null, overhead)).toThrow(/time|start/i);
});

test.each([-120000, 120000])('R-08: threshold contact at offset %i alone has no duration', offset => {
  const edge = overhead + offset;
  const mask = api.observeAt(iss, station, edge).elevation;
  const left = [iss, station, edge - 30000, edge, mask];
  const right = [iss, station, edge, edge + 30000, mask];
  const [outside, inside] = offset < 0 ? [left, right] : [right, left];
  expect(api.findTransits(...outside)).toEqual([]);
  expect(api.findTransitsDebug(...outside).diagnostics.terminationReason).toBe('noTransitPredicted');
  expect(api.findTransits(...inside)).toMatchObject([{ duration: 30000 }]);
});

test('R-08: a zero-length LOS contact cannot consume the next transit slot', () => {
  const edge = overhead + 120000;
  const mask = api.observeAt(iss, station, edge).elevation;
  const args = [iss, station, edge, edge + 24000000, mask, 1];
  const passes = api.transits(...args);
  expect(passes).toHaveLength(1);
  expect(passes[0].start).toBeGreaterThan(edge);
  expect(passes[0].duration).toBeGreaterThan(0);
  expect(api.findTransitsDebug(...args).transits).toEqual(passes);
});

test('R-08: horizon rounded to the query end does not produce a ground window', () => {
  const rise = overhead - 320176;
  expect(api.observeAt(iss, station, rise - 1).elevation).toBeLessThan(0);
  expect(api.observeAt(iss, station, rise).elevation).toBeGreaterThan(0);
  const args = [iss, station, rise - 2000, rise];
  expect(api.visibilityWindows(...args)).toEqual([]);
  expect(api.transitSegment(...args)).toBeNull();
  expect(api.visibilityWindows(iss, station, rise, rise + 1)).toEqual([[rise, rise + 1]]);
});

test('BUG-03: a one-millisecond interval inside a pass is preserved', () => {
  const [pass] = api.findTransits(iss, station, overhead, overhead + 1, 0);
  expect(pass).toMatchObject({ start: overhead, end: overhead + 1, duration: 1 });
});
