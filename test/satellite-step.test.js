const { spawnSync } = require('node:child_process');
const api = require('../jspredict-dc');
const { geo, iss, start } = require('./orbits');

// A regression to the old zero-step loop must not hang Jest itself.
test.each([0, -1, NaN, Infinity, -Infinity])('BUG-02: reject stepSeconds=%s before scanning', step => {
  const result = spawnSync(process.execPath, ['-e', `
    const api = require('./jspredict-dc');
    const { geo, iss, start } = require('./test/orbits');
    require('node:assert/strict').throws(
      () => api.satelliteVisibilityWindows(iss, geo, start, start + 2000, ${step}),
      /stepSeconds/
    );
  `], { cwd: require('node:path').join(__dirname, '..'), timeout: 2500, encoding: 'utf8' });
  expect(result.error).toBeUndefined();
  expect(result.stderr).toBe('');
  expect(result.status).toBe(0);
});

test.each([
  [start, start - 1], [start, start], [new Date(NaN), start],
  [start, 9e15], [undefined, start], [Date.now() - 1000, null],
])('BUG-02: invalid satellite query %s to %s', (a, b) => {
  expect(() => api.satelliteVisibilityWindows(iss, geo, a, b)).toThrow(/time|end/i);
});

test('R-02: reject impossible budgets early and count actual adaptive samples', () => {
  expect(() => api.satelliteVisibilityWindows(iss, geo, start, start + 1000000, 0.001))
    .toThrow(/iteration limit/i);
  const previous = api.setIterationLimit();
  try {
    api.setIterationLimit(3);
    expect(api.satelliteVisibilityWindows(iss, geo, start, start + 2000, 1))
      .toEqual([[start, start + 2000]]);
    const hidden = start + 600000;
    expect(() => api.satelliteVisibilityWindows(iss, geo, hidden, hidden + 2000, 1))
      .toThrow(/iteration limit/i);
  } finally {
    api.setIterationLimit(previous);
  }
});

test('BUG-02: millisecond steps preserve clipped visibility and iteration bounds count samples', () => {
  const previous = api.setIterationLimit();
  try {
    api.setIterationLimit(4);
    expect(api.satelliteVisibilityWindows(iss, geo, start, start + 3, 0.001))
      .toEqual([[start, start + 3]]);
    expect(api.satelliteVisibilityWindows(iss, geo, start, start + 3, 1e-7))
      .toEqual([[start, start + 3]]);
    expect(() => api.satelliteVisibilityWindows(iss, geo, start, start + 5, 0.001))
      .toThrow(/iteration/i);
    expect(() => api.satelliteVisibilityWindows(geo, geo, start, start + 5, 0.001))
      .toThrow(/iteration/i);
  } finally {
    api.setIterationLimit(previous);
  }
});
