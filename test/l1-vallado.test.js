const api = require('../jspredict-dc');
const satellite = require('satellite.js');
const { cases } = require('./reference/vallado.json');

const counts = { '00005': 13, '04632': 5, '06251': 25, '08195': 25, '14128': 25, '24208': 13 };
const error = ({ x, y, z }, [a, b, c]) => 1000 * Math.hypot(x - a, y - b, z - c);

for (const [id, count] of Object.entries(counts)) {
  const { epoch, tle, vectors } = cases[id];
  const source = tle.join('\n');
  const exactMs = Date.parse(epoch) + Number(epoch.slice(23, 26)) / 1000;
  test('L1: TLE epoch and verification record count ' + id, () => {
    expect(vectors).toHaveLength(count);
    const meta = api.parseTle(source);
    expect(Number(meta.noradCatalogNumber)).toBe(Number(id));
    expect(Math.abs(meta.epochMs - exactMs)).toBeLessThan(0.05);
    expect(meta.isDeepSpace).toBe(!['00005', '06251'].includes(id));
  });

  test.each(vectors)('L1: ' + id + ' at %i min', (minutes, ...state) => {
    const v = state.slice(3);
    const raw = satellite.sgp4(satellite.twoline2satrec(...tle), minutes);
    expect(error(raw.position, state)).toBeLessThan(0.001);
    expect(error(raw.velocity, v)).toBeLessThan(0.00001);

    const utc = Math.round(exactMs) + minutes * 60000;
    const { eci, timestamp } = api.observeAt(source, undefined, utc);
    expect(timestamp).toBe(utc);
    // Allow the actual epoch rounding plus 0.08 ms for Julian date arithmetic.
    const dt = Math.abs(Math.round(exactMs) - exactMs) + 0.08;
    expect(error(eci.position, state)).toBeLessThan(0.001 + dt * Math.hypot(...v));
    expect(error(eci.velocity, v)).toBeLessThan(0.00001 + dt * 0.011);
  });
}

test('L1: UTC leap day, explicit offset, millisecond truncation and leap second rejection', () => {
  const source = cases['04632'].tle.join('\n');
  const t = Date.UTC(2004, 1, 29, 23, 59, 59, 999);
  const at = value => api.observeAt(source, undefined, value);
  expect(at('2004-03-01T07:59:59.999+08:00')).toEqual(at(t));
  expect(at('2004-02-29T23:59:59.999999Z')).toEqual(at(t));
  expect(at(new Date(t + 1)).timestamp).toBe(t + 1);
  expect(at(t + 1).eci).not.toEqual(at(t).eci);
  expect(() => at('2016-12-31T23:59:60Z')).toThrow(/time/i);
});
