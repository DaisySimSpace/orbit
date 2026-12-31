const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { mkdirSync, writeFileSync } = require('node:fs');
const { cpus, release } = require('node:os');
const { performance } = require('node:perf_hooks');
// npm can put a different Node executable on PATH inside a lifecycle script.
if (process.env.ORBIT_EXPECT_NODE_MAJOR !== undefined) {
  assert.equal(process.versions.node.split('.')[0], process.env.ORBIT_EXPECT_NODE_MAJOR,
    'npm script Node runtime differs from the requested matrix version');
}
const api = require('../jspredict-dc');
const { iss, geo, station, start } = require('../test/orbits');
const { cases } = require('../test/reference/vallado.json');
const day = 86400000;

const jobs = [];
function measure(name, run) {
  jobs.push({ name, run });
}

function sample({ name, run }) {
  const baseline = run();
  global.gc();
  const before = process.memoryUsage();
  const rounds = [];
  for (let i = 0; i < 5; i++) {
    const cpu = process.cpuUsage();
    const t = performance.now();
    let result = run();
    const wallMs = performance.now() - t;
    const { user, system } = process.cpuUsage(cpu);
    const { rss, heapUsed } = process.memoryUsage();
    assert.deepEqual(result, baseline);
    result = null;
    global.gc();
    rounds.push({ wallMs, cpuMs: (user + system) / 1000, rss, heapUsed,
      retainedHeapDelta: process.memoryUsage().heapUsed - before.heapUsed });
  }
  const median = key => rounds.map(row => row[key]).sort((a, b) => a - b)[2];
  return { name, medianMs: median('wallMs'), medianCpuMs: median('cpuMs'),
    peakRssKiB: process.resourceUsage().maxRSS, before, rounds };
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

measure('ISS to GEO visibility over 24 h at 1 s', () => {
  const windows = api.satelliteVisibilityWindows(iss, geo, start, start + day, 1);
  assert.equal(windows.length, 16);
  assert.equal(windows.at(-1)[1], start + day);
  return windows;
});

if (process.argv[2] === '--worker') {
  console.log(JSON.stringify(sample(jobs[Number(process.argv[3])])));
} else {
  const report = {
    commit: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    utc: new Date().toISOString(), node: process.version, platform: process.platform,
    os: release(), arch: process.arch, cpu: cpus()[0].model.trim(),
    satellite: require('satellite.js/package.json').version, results: [],
  };
  for (const index of jobs.keys()) {
    const row = JSON.parse(execFileSync(process.execPath,
      ['--expose-gc', __filename, '--worker', String(index)], { encoding: 'utf8', timeout: 120000 }));
    report.results.push(row);
    console.log(row.name, row.medianMs.toFixed(2), 'ms, peak RSS', row.peakRssKiB, 'KiB');
  }
  mkdirSync('build', { recursive: true });
  writeFileSync('build/benchmark.json', JSON.stringify(report, null, 2) + '\n');
}
