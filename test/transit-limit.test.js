const api = require('../jspredict-dc');
const { iss, station, overhead } = require('./orbits');

test.each([0, 10])('BUG-04: zero limit suppresses even an ongoing pass above %i degrees', threshold => {
  const args = [iss, station, overhead, overhead + 60000, threshold];
  expect(api.findTransits(...args, 1)).toHaveLength(1);
  expect(api.findTransits(...args, 0)).toEqual([]);
  expect(api.transits(...args, 0)).toEqual([]);
});

test.each(['findTransits', 'transits', 'findTransitsDebug'])(
  'R-08: %s rejects fractional counts instead of rounding up', name => {
    const args = [iss, station, overhead, overhead + 86400000, 0];
    for (const limit of [0.1, 0.999, 1.5, 2.75]) {
      expect(() => api[name](...args, limit)).toThrow(RangeError);
      expect(() => api[name](...args, limit)).toThrow(/maxTransits.*integer/i);
    }
    for (const limit of [NaN, Infinity, -1]) {
      expect(() => api[name](...args, limit)).toThrow(/maxTransits/i);
    }
    const result = api[name](...args, 2);
    expect(result.transits ?? result).toHaveLength(2);
  },
);

test('BUG-04: diagnostics remain available when no passes are requested', () => {
  const result = api.findTransitsDebug(iss, station, overhead, overhead + 60000, 0, 0);
  expect(result.transits).toEqual([]);
  expect(result.diagnostics).toMatchObject({
    searchIterations: 0,
    terminationReason: 'maxTransitsReached',
    lastScanTime: overhead,
    sampledPoints: 2,
  });
  expect(result.diagnostics.maxElevationInWindow).toBeGreaterThan(0);
});
