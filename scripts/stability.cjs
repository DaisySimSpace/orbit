const assert = require('node:assert/strict');
const { cpus } = require('node:os');
const { performance } = require('node:perf_hooks');
const api = require('../jspredict-dc');
const { iss, geo, station, start } = require('../test/orbits');
const { cases } = require('../test/reference/vallado.json');
const day = 86400000;

console.log(process.version, process.platform, process.arch, cpus()[0].model);
function measure(name, run) {
  const baseline = run();
  const wall = [];
  const cpu = process.cpuUsage();
  const before = process.memoryUsage();
  for (let i = 0; i < 5; i++) {
    const t = performance.now();
    const result = run();
    wall.push(performance.now() - t);
    assert.deepEqual(result, baseline);
  }
  const { user, system } = process.cpuUsage(cpu);
  const after = process.memoryUsage();
  console.log(JSON.stringify({
    name, medianMs: +wall.sort((a, b) => a - b)[2].toFixed(2),
    cpuTotalMs: (user + system) / 1000, rssDeltaBytes: after.rss - before.rss,
    heapDeltaBytes: after.heapUsed - before.heapUsed,
  }));
}

measure('1000 single ISS observations', () => {
  let sum = 0;
  for (let i = 0; i < 1000; i++) sum += api.observeAt(iss, station, start).rangeSat;
  assert.ok(Number.isFinite(sum) && sum > 0);
  return sum;
});

measure('6 satellites x 240 epochs', () => Object.values(cases).map(({ tle, epoch }) => {
  const source = tle.join('\n');
  const t = Date.parse(epoch);
  return Array.from({ length: 240 }, (_, i) => {
    const altitude = api.observeAt(source, undefined, t + i * 60000).altitude;
    assert.ok(Number.isFinite(altitude));
    return altitude;
  });
}));

measure('24 h ISS ephemeris at 30 s', () => {
  const rows = api.ephemeris(iss, station, start, start + day, 30000);
  assert.equal(rows.length, 2880);
  return rows.map((row, i) => {
    assert.equal(row.timestamp, start + i * 30000);
    assert.ok(Number.isFinite(row.elevation));
    return row.elevation;
  });
});

measure('7 days of ISS passes', () => {
  const passes = api.findTransits(iss, station, start, start + 7 * day, 0);
  assert.ok(passes.at(-1).end > start + 6 * day);
  return passes;
});

measure('4 GEO stations over 3 days', () => [0, 90, -90, 180].map(lon => {
  const end = start + 3 * day;
  const windows = api.visibilityWindows(geo, [0, lon, 0], start, end);
  assert.deepEqual(windows, lon > 0 ? [[start, end]] : []);
  return windows;
}));
