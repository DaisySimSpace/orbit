const api = require('../jspredict-dc');
const { geo, start } = require('./orbits');
const args = [geo, [0, 0, 0], start, start + 60000];

describe.each(['findTransits', 'transits', 'findTransitsDebug'])('R-12: %s', name => {
  test.each([NaN, Infinity, -Infinity, '4'])('rejects minElevation %p', value => {
    const search = () => api[name](...args, value);
    expect(search).toThrow(RangeError);
    expect(search).toThrow(/minElevation.*finite/);
  });

  test('preserves default and finite negative thresholds', () => {
    expect(api[name](...args)).toEqual(api[name](...args, 4));
    const result = api[name](...args, -90);
    expect(result.transits ?? result).toHaveLength(1);
  });
});

describe.each(['setMax', 'setIterationLimit'])('R-12: %s', name => {
  afterEach(() => api.setIterationLimit('auto'));

  test.each([0.1, 0, -1, NaN, Infinity, -Infinity])('rejects %p without changing the limit', value => {
    api[name](1);
    expect(() => api[name](value)).toThrow(/max/);
    expect(api.setIterationLimit()).toBe(1);
    expect(() => api.visibilityWindows(...args)).toThrow(/iteration limit/i);
  });

  test('retains existing rounding for usable limits', () => {
    expect(api[name](2.9)).toBe(2);
    expect(api.visibilityWindows(...args)).toEqual([]);
  });
});
