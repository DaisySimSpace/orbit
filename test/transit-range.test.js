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

test('BUG-03: a one-millisecond interval inside a pass is preserved', () => {
  const [pass] = api.findTransits(iss, station, overhead, overhead + 1, 0);
  expect(pass).toMatchObject({ start: overhead, end: overhead + 1, duration: 1 });
});
