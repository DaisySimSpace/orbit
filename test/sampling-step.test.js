const api = require('../jspredict-dc');
const { iss, station, start } = require('./orbits');
const args = [iss, station, start, start + 3];
const debug = scanStepMs => api.findTransitsDebug(...args, 0, 0, { scanStepMs }).diagnostics;

beforeEach(() => api.setIterationLimit(8));
afterEach(() => api.setIterationLimit('auto'));

describe.each([
  ['ephemeris', step => api.ephemeris(...args, step)],
  ['getEphemeris', step => api.getEphemeris(...args, step)],
  ['findTransitsDebug', debug],
])('R-13: %s', (_, sample) => {
  test.each([
    0.1, 0.00001, '0.1', { seconds: 0.0001 }, { ms: Infinity },
    { days: Number.MAX_VALUE }, NaN, Infinity, 0, -1,
  ])('rejects a non-advancing or non-finite interval %p', step => {
    expect(() => sample(step)).toThrow(RangeError);
  });
});

test.each([1, '1', { seconds: 0.001 }, { ms: 0.5, seconds: 0.0005 }])(
  'R-13: one millisecond advances on both grids for %p', step => {
    expect(api.ephemeris(...args, step).map(obs => obs.timestamp))
      .toEqual([start, start + 1, start + 2]);
    expect(debug(step)).toMatchObject({ scanStepMs: 1, sampledPoints: 4 });
  },
);

test('R-13: preserves the existing 1.5 ms grids and explicit sampling limits', () => {
  expect(api.ephemeris(...args, 1.5).map(obs => obs.timestamp))
    .toEqual([start, start + 1, start + 2]);
  expect(debug(1.5)).toMatchObject({ scanStepMs: 1.5, sampledPoints: 3 });
  api.setIterationLimit(2);
  expect(api.ephemeris(...args, 1).map(obs => obs.timestamp)).toEqual([start, start + 1]);
  expect(debug(1).sampledPoints).toBe(2);
});
