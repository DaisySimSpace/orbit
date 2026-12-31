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

test.each([
  ['26000', '2025-12-31T04:57:36.000Z'],
  ['26  1', '2026-01-01T04:57:36.000Z'],
  ['26 11', '2026-01-11T04:57:36.000Z'],
])('R-03: accept epoch %s without changing its UTC meaning', (epoch, utc) => {
  const tle = { line1: checked(line1.replace('26111', epoch)), line2 };
  expect(api.parseTle(tle).epoch).toBe(utc);
});

test.each([[44], [53], [44, 53]].map(fields => [fields]))(
  'R-03: blank exponent fields %j propagate as zero while preserving raw input', fields => {
    const fill = value => checked(fields.reduce((line, offset) =>
      line.slice(0, offset) + value + line.slice(offset + 8), line1));
    const blank = fill('        ');
    const zero = fill(' 00000+0');
    const source = api.fromTle(blank, line2);
    expect(api.parseTle(source).raw.line1).toBe(blank);
    const explicit = { line1: zero, line2 };
    expect(api.parseOrbitElements(source)).toEqual(api.parseOrbitElements(explicit));
    const actual = api.observeAt(source, station, start);
    expect(actual).not.toBeNull();
    expect(actual).toEqual(api.observeAt(explicit, station, start));
  },
);

test.each([
  ...[8, 17, 32, 43, 52, 61, 63].map(i => [1, i, 'X', /separator/i]),
  ...[7, 16, 25, 33, 42, 51].map(i => [2, i, 'X', /separator/i]),
  [1, 7, '?', /classification/i],
  [1, 9, '98067   ', /designator/i],
  [1, 9, '98A01A  ', /designator/i],
  [1, 62, 'X', /ephemeris/i],
  [1, 64, '  2a', /element set/i],
  [2, 63, 'abcde', /revolution/i],
])('R-04: reject a checksummed violation on line %i at offset %i (%s)', (number, i, value, message) => {
  const lines = [line1, line2];
  const line = lines[number - 1];
  lines[number - 1] = checked(line.slice(0, i) + value + line.slice(i + value.length));
  expect(() => api.fromTle(...lines)).toThrow(message);
  expect(() => api.observeAt(lines.join('\n'), station, start)).toThrow(message);
});

test.each(['        ', '98067  A', '98 67A  '])('R-04: accept designator "%s"', designator => {
  const first = checked(line1.slice(0, 9) + designator + line1.slice(17));
  const second = checked(line2.slice(0, 63) + '   12');
  expect(api.parseTle({ line1: first, line2: second }).revolutionNumberAtEpoch).toBe(12);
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
