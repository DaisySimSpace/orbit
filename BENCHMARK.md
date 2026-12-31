# Performance and memory baseline

Run `npm ci --replace-registry-host=always` followed by `npm run benchmark` in a clean Git checkout. The command overwrites `build/benchmark.json` with six independent process measurements, environment details, Git revision and five raw rounds per workload. The inputs come from [fixed orbits](test/orbits.js) and [Vallado fixtures](test/reference/vallado.json).

Each child process runs one workload once to warm up, holds the expected result, requests garbage collection and records starting memory. Each of five rounds times the calculation and its internal assertions. Comparison against the warmup and explicit garbage collection occur outside the timer. A different result or a worker timeout of 120 seconds fails the run. The report records

- Wall time and process CPU time per round in milliseconds. CPU sums user and system time across threads.
- RSS and used heap in bytes just after calculation. Peak RSS in KiB covers the child process lifetime including startup, warmup and comparisons.
- Retained heap delta in bytes after each explicit collection relative to the warm baseline. A negative delta is possible. Five rounds cannot rule out a slow leak.

## Recorded run

Commit `860cf54`, Windows x64 10.0.26300, Ryzen 7 5800H, Node 22.22.3, satellite.js 6.0.2. Timings are medians. The last column is the fifth retained heap delta.

| Workload | Wall ms | CPU ms | Peak RSS MiB | Heap KiB |
| --- | ---: | ---: | ---: | ---: |
| 1,000 ISS observations at one instant | 70.23 | 78 | 73.15 | 208.68 |
| 6 satellites × 240 one-minute samples | 79.53 | 126 | 77.96 | 351.91 |
| 24 h ISS ephemeris every 30 s | 85.75 | 141 | 97.03 | 226.96 |
| 7 days of ISS passes | 156.00 | 203 | 69.36 | 126.92 |
| 4 GEO stations over 3 days | 313.11 | 234 | 77.17 | 176.68 |
| 24 h ISS/GEO mutual visibility at 1 s | 626.79 | 468 | 73.61 | 170.89 |

For comparisons, run both commits on the same idle machine with identical Node, lockfile, workload and power settings. Alternate their order and examine the raw rounds before attributing changes to the SDK. Shared runners can vary widely. No absolute timing threshold is enforced. These figures do not predict browser responsiveness.
