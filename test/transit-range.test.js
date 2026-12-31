const api = require('../jspredict-dc');
const { iss, station, overhead } = require('./orbits');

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
