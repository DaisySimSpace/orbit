const api = require('../jspredict-dc');
const { execFileSync } = require('node:child_process');
const { geo, iss, station, start } = require('./orbits');
const day = 86400000;
const east = [0, 90, 0];

// Exercise the real Node entry point with fresh defaults and a wall-clock timeout.
function scan(method, args) {
  const script = `const api = require('./jspredict-dc');
    console.log(JSON.stringify(api.${method}(...${JSON.stringify(args)})));`;
  return JSON.parse(execFileSync(process.execPath, ['-e', script], {
    cwd: require('node:path').join(__dirname, '..'), timeout: 30000, encoding: 'utf8',
  }));
}

test('R-01: a 35-day GEO window ends at the requested boundary', () => {
  const end = start + 35 * day;
  expect(api.observeAt(geo, east, end).elevation).toBeGreaterThan(30);
  expect(scan('groundVisibilityWindows', [geo, east, start, end])).toEqual([[start, end]]);
});

test('R-01: ground windows do not inherit the default pass count cap', () => {
  const end = start + 20 * day;
  const windows = scan('visibilityWindows', [iss, station, start, end]);
  expect(windows.length).toBeGreaterThan(api.DEFAULT_MAX_TRANSITS);
  const tail = api.visibilityWindows(iss, station, end - day, end);
  expect(tail.length).toBeGreaterThan(0);
  expect(windows.slice(-tail.length)).toEqual(tail);
});

test('R-01: a search limit is never a loss of signal', () => {
  expect(() => api.visibilityWindows(geo, east, start, start + 1000001 * 30000))
    .toThrow(/iteration limit/i);
  const previous = api.setIterationLimit();
  try {
    api.setIterationLimit(99999);
    expect(() => api.visibilityWindows(geo, east, start, start + 35 * day))
      .toThrow(/iteration limit/i);
    api.setIterationLimit(2);
    const args = [geo, east, start, start + 90000];
    for (const search of [api.visibilityWindows, api.findTransits, api.transitSegment]) {
      expect(() => search(...args)).toThrow(/iteration limit/i);
    }
    const partial = api.findTransitsDebug(...args);
    expect(partial.transits).toEqual([]);
    expect(partial.diagnostics).toMatchObject({
      terminationReason: 'maxIterationsReached', lastScanTime: start + 60000,
    });
    const exact = [geo, east, start, start + 60000];
    expect(api.visibilityWindows(...exact)).toEqual([[start, start + 60000]]);
    expect(api.findTransitsDebug(...exact).diagnostics.terminationReason).toBe('windowEnded');
  } finally {
    api.setIterationLimit(previous);
  }
});
