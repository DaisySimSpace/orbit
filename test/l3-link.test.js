const api = require('../jspredict-dc');
const { tle, link: { start, end, windows } } = require('./reference/events.json');
const iss = tle.iss.join('\n');
const geo = tle.geo.join('\n');

test.each([1, 10])('L3: independent line-of-sight crossings at %i s steps', step => {
  expect(windows).toHaveLength(5);
  const actual = api.satelliteVisibilityWindows(iss, geo, start, end, step);
  expect(actual).toHaveLength(windows.length);
  expect(api.satelliteVisibilityWindows(geo, iss, start, end, step)).toEqual(actual);
  actual.forEach(([a, b], i) => {
    expect(a).toBeLessThan(b);
    if (i) expect(a).toBeGreaterThan(actual[i - 1][1]);
    [a, b].forEach((t, j) => {
      const ref = windows[i][j];
      if (ref === start || ref === end) expect(t).toBe(ref);
      expect(t - ref).toBeGreaterThanOrEqual(-1);
      expect(t - ref).toBeLessThanOrEqual(step * 1000);
    });
  });
});

test('L3: clipping either side of the first occultation and coincident states', () => {
  const t = windows[0][1];
  expect(api.satelliteVisibilityWindows(iss, geo, t - 2000, t - 1000, 0.1))
    .toEqual([[t - 2000, t - 1000]]);
  expect(api.satelliteVisibilityWindows(iss, geo, t + 1000, t + 2000, 0.1)).toEqual([]);
  expect(api.satelliteVisibilityWindows(iss, iss, start, start + 60000)).toEqual([]);
});
