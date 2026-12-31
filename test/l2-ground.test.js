const api = require('../jspredict-dc');
const { tle, ground } = require('./reference/events.json');

test('L2: reference scenario and pass counts', () => {
  expect(ground.map(g => g.passes.length)).toEqual([7, 4, 0, 1]);
});

for (const { key, site, start, end, mask, samples, passes } of ground) {
  const args = [tle[key].join('\n'), site, start, end];
  describe('L2: ' + key + ' at ' + site.join(','), () => {
    test.each(samples)('look angles and slant range at %i', (utc, az, el, km) => {
      const obs = api.observeAt(args[0], site, utc);
      expect(Math.abs((obs.azimuth - az + 540) % 360 - 180)).toBeLessThan(0.001);
      expect(Math.abs(obs.elevation - el)).toBeLessThan(0.001);
      expect(Math.abs(obs.rangeSat - km)).toBeLessThan(0.001);
    });

    test('rise, set, duration, peak and ground windows', () => {
      const actual = api.findTransits(...args, mask);
      expect(actual).toHaveLength(passes.length);
      passes.forEach((p, i) => {
        const result = actual[i];
        expect(Math.abs(result.start - p.start)).toBeLessThanOrEqual(250);
        expect(Math.abs(result.end - p.end)).toBeLessThanOrEqual(250);
        expect(result.duration).toBe(result.end - result.start);
        expect(Math.abs(result.duration - (p.end - p.start))).toBeLessThanOrEqual(500);
        expect(Math.abs(result.apexTime - p.apexTime)).toBeLessThanOrEqual(2500);
        expect(Math.abs(result.maxElevation - p.maxElevation)).toBeLessThan(0.1);
      });
      if (mask === 0) {
        expect(api.groundVisibilityWindows(...args)).toEqual(actual.map(p => [p.start, p.end]));
      }
    });
  });
}
