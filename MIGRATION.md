# Moving from jspredict-dc 3.0.2 to @daisyspace/orbit 1.0.0

The package name and version series change together. Orbit keeps the v3 calling conventions, 32 public entries and compatibility aliases. Check your error handling and saved visibility results before switching. The two packages maintain independent runtime settings.

## Try the candidate locally

Run `npm ci --replace-registry-host=always` and `npm run build` in the candidate checkout. Save the following example as an `.mjs` file in the repository root, or install the local tarball in a separate application with `npm pack --ignore-scripts` followed by `npm install /path/to/daisyspace-orbit-1.0.0.tgz` in that application.

```js
import orbit from '@daisyspace/orbit'

const tle = [
  '1 36287U 10001A   26109.85363417 -.00000277  00000+0  00000+0 0  9998',
  '2 36287   4.1565  60.5521 0003675 290.8249 304.3778  1.00271515 59584',
].join('\n')
const start = Date.parse('2026-04-20T08:27:14Z')
const end = start + 90000
const visible = orbit.visibilityWindows(tle, [0, 90, 0], start, end)
const hidden = orbit.visibilityWindows(tle, [0, 0, 0], start, end)
console.log(visible, hidden) // [[start, end]] and []
```

For CommonJS, replace the import with `const orbit = require('@daisyspace/orbit')`. TypeScript users can import types such as `ObserveResult` and `Transit` from the same package root. Use the root entry point even though the files inside the archive retain historical names.

## Review these call sites

| Area | Migration action |
| --- | --- |
| TLEs | Keep the original fixed columns. Check the two catalog IDs, checksums and numeric fields. Catch malformed input at ingestion. A test for a returned NaN alone will miss a thrown error. |
| Timestamps | Pass Date, Unix milliseconds or ISO strings with an explicit UTC offset. For searches, use an end strictly after the start. Missing or unsupported time arguments raise TypeError. Invalid instants and reversed or empty ranges raise RangeError. |
| Observation | Check for `null` after `observeAt` when propagation fails. Search methods can throw on failed propagation. Keep those errors distinct from a successful empty result. |
| Passes | Supply a finite elevation threshold in degrees and an integer count of zero or more. Zero suppresses ongoing passes too. Only positive durations count. The diagnostic method can still sample at zero count. |
| Ground visibility | Recheck previously cached GEO results. A satellite below the local horizon can have no windows for the entire query. Events near peaks or minima can now differ from earlier results. |
| Sampling | Numeric ephemeris intervals and diagnostic scan steps use milliseconds and must be finite and at least 1 ms. The satellite-to-satellite step uses **seconds** and must be finite and positive. Very short events may fall between samples. |
| Limits | Both window searches use size-dependent automatic budgets capped at 1,000,000 iterations. A numeric limit, including 99,999, requests a hard cap. Use `setIterationLimit('auto')` to restore automatic selection. The numeric getter alone cannot distinguish modes. |

Compare representative below-horizon, continuous and interrupted passes in your application. Review [numerical limits](ACCURACY.md) before choosing tolerances and [validation instructions](TESTING.md) to reproduce the regression tests.
