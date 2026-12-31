const api = require('../jspredict-dc');
const { execFileSync } = require('node:child_process');
const { geo, iss, station, start } = require('./orbits');
const day = 86400000;
const east = [0, 90, 0];

// Exercise the real Node entry point with fresh defaults and a wall-clock timeout.
function scan(method, args, setup = '') {
  const script = `const api = require('./jspredict-dc');
    ${setup}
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

test('R-02: automatic sizing preserves every ISS/GEO one-second window over a full day', () => {
  const actual = scan('satelliteVisibilityWindows', [iss, geo, start, start + day, 1]);
  // M1 offsets in milliseconds. Hidden intervals use half-second steps.
  expect(actual.map(pair => pair.map(time => time - start))).toEqual([
    [0, 374000], [2873000, 6217000], [8741500, 12015500], [14547000, 17834000],
    [20353500, 23742500], [26233500, 29847500], [32314000, 36081000], [38549500, 42107500],
    [44603500, 47963500], [50485000, 53765000], [56295000, 59579000], [62097500, 65471500],
    [67962000, 71541000], [74005000, 77768000], [80232000, 83823000], [86315500, 86400000],
  ]);
});

test('R-10: explicit 99999 and auto remain distinct after a temporary override', () => {
  const args = [geo, east, start, start + 35 * day];
  api.setIterationLimit(2);
  api.setIterationLimit(99999);
  expect(() => api.visibilityWindows(...args)).toThrow(/iteration limit/i);
  expect(api.setIterationLimit('auto')).toBe(99999);
  expect(api.setMax()).toBe(99999);
  expect(api.setMax('auto')).toBe(99999);
  const reset = "api.setIterationLimit(99999); api.setIterationLimit('auto');";
  expect(scan('visibilityWindows', args, reset)).toEqual([[start, args[3]]]);
  expect(scan('satelliteVisibilityWindows', [iss, geo, start, start + day, 1], reset)).toHaveLength(16);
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
