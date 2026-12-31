const api = require('../jspredict-dc');
const { iss, geo, station, start } = require('./orbits');
const [line1, line2] = iss.split('\n');

function checked(line) {
  const fields = line.slice(0, 68);
  const sum = fields.replace(/-/g, '1').replace(/\D/g, '').split('').reduce((s, d) => s + Number(d), 0);
  return fields + (sum % 10);
}

test.each([
  ['short lines', '1 foo\n2 bar'],
  ['swapped lines', [line2, line1].join('\n')],
  ['mismatched catalog numbers', [line1, geo.split('\n')[1]].join('\n')],
  ['bad check digit', iss.slice(0, -1) + '0'],
  ['multiple records', iss + '\n' + geo],
  ['invalid epoch', [checked(line1.replace('26111.', '26367.')), line2].join('\n')],
  ['bad drag field', [checked(line1.replace('19000-3', '19X00-3')), line2].join('\n')],
  ['bad eccentricity', [line1, checked(line2.replace('0004684', '00?4684'))].join('\n')],
  ['partial number', [line1, checked(line2.replace('51.6416', '51.64x6'))].join('\n')],
  ['inclination', [line1, checked(line2.replace(' 51.6416', '181.6416'))].join('\n')],
  ['zero mean motion', [line1, checked(line2.replace('15.50271675', '00.00000000'))].join('\n')],
])('BUG-05: reject %s before creating a satellite record', (_, tle) => {
  expect(() => api.observeAt(tle, station, start)).toThrow(/TLE/);
  expect(() => api.normalizeOrbitSource(tle)).toThrow(/TLE/);
  expect(() => api.parseTle(tle)).toThrow(/TLE/);
});

test('BUG-05: object, normalized and split TLE input enforce the same checks', () => {
  const bad = { line1, line2: line2.slice(0, -1) + '0' };
  expect(() => api.fromTle(bad.line1, bad.line2)).toThrow(/checksum/i);
  expect(() => api.parseOrbitElements(bad)).toThrow(/checksum/i);
  expect(() => api.ephemeris({ kind: 'tle', tle: bad }, station, start, start + 1000))
    .toThrow(/checksum/i);
  const normalized = api.fromTle(line1, line2);
  expect(api.observeAt(normalized, station, start)).toEqual(api.observeAt(iss, station, start));
});

test('BUG-05: non-finite state vectors cannot leak through observation or visibility', () => {
  const satrec = require('satellite.js').twoline2satrec(line1, line2);
  satrec.mo = NaN;
  expect(api.observeAt(satrec, station, start)).toBeNull();
  expect(() => api.satelliteVisibilityWindows(satrec, geo, start, start + 1000))
    .toThrow(/propagation/i);
});
