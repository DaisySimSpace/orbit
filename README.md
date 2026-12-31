[中文](README.zh-CN.md) | English

# @daisyspace/orbit

`@daisyspace/orbit` continues the jspredict-dc v3 satellite propagation and visibility SDK built on [`satellite.js`](https://github.com/shashwatak/satellite-js).

The scoped package starts its own version series at **1.0.0**. This candidate keeps the 32 exports and bundle filenames of the jspredict-dc v3 line. npm publication is disabled while the candidate is under review. See [provenance](PROVENANCE.md), [validation](TESTING.md) and [accuracy](ACCURACY.md).

When migrating from `jspredict-dc@3.0.2`, change the import to `import orbit from '@daisyspace/orbit'` or `const orbit = require('@daisyspace/orbit')`. Review error handling for malformed TLEs and failed searches. A valid search with no passes returns an empty array. A failed propagation during a pass search throws.

## What this package does

- propagate a satellite to any UTC time
- sample ephemeris over a time window
- predict transits and visibility windows for a ground observer
- estimate orbital period from an orbit source or a Cartesian radius
- accept TLE/2LE/3LE, OMM XML, OMM KVN, CSV, JSON GP, or already-parsed `satrec`-like input
- preserve 2.0 names while offering clearer v3 method names
- expose normalized orbit metadata and mean elements for TLE and OMM-family inputs

## Quick Start

```bash
npm ci --replace-registry-host=always
npm run build
```

```js
// Run from the repository root after building.
const jspredict = require('@daisyspace/orbit');

const tle = `ISS (ZARYA)
1 25544U 98067A   26111.20666667  .00010600  00000+0  19000-3 0  9999
2 25544  51.6416 160.4574 0004684  38.4897 102.1035 15.50271675444747`;

const observer = [39.9042, 116.4074, 0.05];
const time = new Date('2026-04-20T08:27:14Z');

const observation = jspredict.observeAt(tle, observer, time);
const ephemeris = jspredict.ephemeris(tle, observer, time, new Date('2026-04-20T09:27:14Z'), { minutes: 5 });
const transits = jspredict.findTransits(tle, observer, time, new Date('2026-04-23T08:27:14Z'), 0);
const debug = jspredict.findTransitsDebug(tle, observer, time, new Date('2026-04-23T08:27:14Z'), 0, 20, { scanStepMs: { minutes: 1 } });
```

## Historical demo

- The original jspredict-dc demo is archived here. This migration has no live demo.
- Repository demo file: [`index.html`](./index.html)

The demo is a Cesium-based verification page. It includes:

- live orbit rendering
- 2D ground-track inspection
- UTC time axis scrubber
- sample preview panel
- plain-text data view for raw output inspection

## Inherited API history (jspredict-dc v3 vs 2.0)

### What changed

- v3 is centered on `satellite.js` 6.x
- v3 removes the separate propagation engine from the public design
- v3 accepts normalized orbit sources instead of requiring one rigid input shape
- v3 uses native `Date` handling instead of a moment-based time layer
- v3 keeps 2.0 names as compatibility aliases so older code can keep working

### API migration map

| 2.0 name | v3 name | Status |
| --- | --- | --- |
| `getPositionByTime` | `observeAt` | kept as alias |
| `getEphemeris` | `ephemeris` | kept as alias |
| `transits` | `findTransits` | kept as alias |
| `getTransitSegment` | `transitSegment` | kept as alias |
| `getVisibilityWindows` | `visibilityWindows` | kept as alias |
| `getSatelliteVisibilityWindows` | `satelliteVisibilityWindows` | kept as alias |
| `getOrbitalPeriodByTle` | `orbitalPeriodFromOrbitSource` | kept as alias |
| `getOrbitalPeriodByCartesian3` | `orbitalPeriodFromCartesian3` | kept as alias |
| `setDebugIntervalLogging` | `printIntervalInfo` | kept as alias |
| `setMax` | `setIterationLimit` | kept as alias |

## Supported orbit inputs

`@daisyspace/orbit` accepts:

- TLE strings, including `2LE` and `3LE`
- OMM XML strings
- OMM KVN strings
- single-record CSV strings
- JSON GP objects
- JSON strings, including CelesTrak single-record arrays
- prebuilt `satrec` objects

Current compatibility target for CelesTrak "Obtain GP Data" is single-record payloads. Multi-record catalog feeds are not yet exposed as a batch parsing API.

Recommended v3 helpers:

- `normalizeOrbitSource(source)`
- `parseOrbitMetadata(source)`
- `parseOrbitElements(source)`
- `parseTle(source)`
- `fromTle(line1, line2)`
- `fromJsonGp(record)`
- `fromOmmXml(xml)`

## Main API

### Observation

- `observeAt(source, observerLocation?, time?)`
- `getPositionByTime(...)` legacy alias

Returns a single observation result at one UTC instant. When an observer location is provided, the result also includes azimuth, elevation, range, and doppler.
`observerLocation` object input also supports `altMeters` / `altitudeMeters` / `heightMeters`.

### Ephemeris

- `ephemeris(source, observerLocation, start, end, interval?)`
- `getEphemeris(...)` legacy alias

Generates repeated observations across a time window.

The ephemeris interval and diagnostic `scanStepMs` must convert to a finite duration of at least 1 ms or they throw `RangeError`. Use whole milliseconds for matching grids. Ephemeris converts each step to a Date and excludes the end time. Diagnostics accumulate fractional steps and include the end if the grid reaches it.

### Transit prediction

- `findTransits(source, observerLocation, start, end, minElevation?, maxTransits?)`
- `transits(...)` legacy alias
- `findTransitsDebug(source, observerLocation, start, end, minElevation?, maxTransits?, options?)`
- `transitSegment(source, observerLocation, start, end)`
- `getTransitSegment(...)` legacy alias

Finds visible passes for a ground observer.

`minElevation` defaults to 4 degrees. Finite negative angles are supported. Non-finite values and numeric strings throw `RangeError`.

`findTransitsDebug` reports the highest elevation observed during both the pass search and the diagnostic scan. `sampledPoints` counts only the diagnostic grid at `scanStepMs`. The search checks local peaks and dips between 30-second samples. It assumes one extremum per refinement bracket and cannot guarantee detection of every grazing pass or gap.

### Visibility windows

- `visibilityWindows(source, observerLocation, start, end)`
- `getVisibilityWindows(...)` legacy alias
- `groundVisibilityWindows(source, observerLocation, start, end)`
- `getGroundVisibilityWindows(...)` alias
- `satelliteVisibilityWindows(source1, source2, start, end, stepSeconds?)`
- `getSatelliteVisibilityWindows(...)` legacy alias

Computes when a satellite is visible to an observer, or when two satellites can see each other.

Pass and visibility searches throw an `Error` if a required propagation fails, including during diagnostics. With no passes, `findTransits` returns an empty array and `transitSegment` returns `null`. Single-time `observeAt` still returns `null` on propagation failure.

### Orbital period

- `orbitalPeriodFromOrbitSource(source)`
- `orbitalPeriodFromTle(...)` legacy alias
- `orbitalPeriodFromCartesian3([x, y, z])`
- `getOrbitalPeriodByTle(...)` legacy alias
- `getOrbitalPeriodByCartesian3(...)` legacy alias

Estimates orbital period from the input orbit or from a Cartesian radius.

### Runtime config

- `setIterationLimit(max)`
- `setMax(max)` legacy alias
- `printIntervalInfo(open)`
- `setDebugIntervalLogging(open)` legacy alias

Use `setIterationLimit('auto')` to restore automatic ground and satellite window budgets (up to 1,000,000 scan iterations) and the default 99,999 for other searches. The getter always returns a number. Writing back `99999` sets an explicit limit even when that number came from the getter. The alias `setMax` behaves identically.

These functions control the iterative search behavior and the optional debug logging.
Numeric iteration limits must be finite and at least 1. Fractions are rounded down. Invalid limits throw `RangeError` without changing the previous setting.

`findTransits`, `transits` and `findTransitsDebug` default to `DEFAULT_MAX_TRANSITS = 100`. Set `maxTransits` to a non-negative integer. Zero returns no passes, including any pass already in progress. Fractional limits previously rounded up in practice and now throw `RangeError`. Only positive-duration passes count toward the limit.

## All exported APIs

| API | Description |
| --- | --- |
| `DEFAULT_MAX_TRANSITS` | Default cap used by `findTransits` and `findTransitsDebug` when `maxTransits` is omitted. |
| `normalizeOrbitSource(source)` | Normalize any supported orbit input into a standard internal source. |
| `parseOrbitMetadata(source)` | Return normalized identity, epoch, orbital elements, and derived orbit-class metadata. |
| `parseOrbitElements(source)` | Return only the normalized orbital-element fields. |
| `parseTle(source)` | Parse TLE-specific metadata such as NORAD ID, international designator, epoch, and revolutions at epoch. |
| `fromTle(line1, line2)` | Build a normalized source from a TLE pair. |
| `fromJsonGp(record)` | Build a normalized source from a JSON GP object. |
| `fromOmmXml(xml)` | Build a normalized source from OMM XML. |
| `observeAt(source, observerLocation?, time?)` | Propagate once and return a single observation. |
| `getPositionByTime(...)` | 2.0 compatibility alias of `observeAt`. |
| `ephemeris(source, observerLocation, start, end, interval?)` | Sample observations across a time span. |
| `getEphemeris(...)` | 2.0 compatibility alias of `ephemeris`. |
| `findTransits(...)` | Search visible passes over a time span. |
| `transits(...)` | 2.0 compatibility alias of `findTransits`. |
| `findTransitsDebug(...)` | Search passes and return diagnostics for no-pass troubleshooting. |
| `transitSegment(...)` | Find a single pass segment within a window. |
| `getTransitSegment(...)` | 2.0 compatibility alias of `transitSegment`. |
| `visibilityWindows(...)` | Return observer visibility windows as `[startMs, endMs]` pairs. |
| `getVisibilityWindows(...)` | 2.0 compatibility alias of `visibilityWindows`. |
| `groundVisibilityWindows(...)` | Explicitly named observer visibility windows API (same behavior as `visibilityWindows`). |
| `getGroundVisibilityWindows(...)` | Alias of `groundVisibilityWindows`. |
| `satelliteVisibilityWindows(...)` | Return mutual visibility windows between two satellites. |
| `getSatelliteVisibilityWindows(...)` | 2.0 compatibility alias of `satelliteVisibilityWindows`. |
| `orbitalPeriodFromOrbitSource(source)` | Estimate orbital period from any supported orbit source. |
| `orbitalPeriodFromTle(...)` | 2.0 compatibility alias of `orbitalPeriodFromOrbitSource`. |
| `orbitalPeriodFromCartesian3([x, y, z])` | Estimate orbital period from a radius vector. |
| `getOrbitalPeriodByTle(...)` | 2.0 compatibility alias of `orbitalPeriodFromOrbitSource`. |
| `getOrbitalPeriodByCartesian3(...)` | 2.0 compatibility alias of `orbitalPeriodFromCartesian3`. |
| `setIterationLimit(max)` | Set the maximum number of iterations used by search routines. |
| `setMax(max)` | 2.0 compatibility alias of `setIterationLimit`. |
| `printIntervalInfo(open)` | Enable or disable interval logging. |
| `setDebugIntervalLogging(open)` | 2.0 compatibility alias of `printIntervalInfo`. |

## Example

```js
const jspredict = require('@daisyspace/orbit');

const tle = `STARLINK-1008
1 44714U 19074B   26109.91670139  .01912102  00000+0  47462-1 0  9994
2 44714  53.1550 346.4090 0001914  94.7468 310.9927 15.36899644  5865`;

const observer = [39.9042, 116.4074, 0.05];
const start = new Date('2026-04-20T08:00:00Z');
const end = new Date('2026-04-20T09:00:00Z');

const current = jspredict.observeAt(tle, observer, new Date('2026-04-20T08:27:14Z'));
const samples = jspredict.ephemeris(tle, observer, start, end, { minutes: 5 });
const passes = jspredict.findTransits(tle, observer, start, end, 0, 5);
const windows = jspredict.visibilityWindows(tle, observer, start, end);
const metadata = jspredict.parseOrbitMetadata(tle);
const elements = jspredict.parseOrbitElements(tle);
```

## Format coverage

The repository test suite verifies that these single-record CelesTrak GP payload styles can all be normalized, parsed, and propagated:

- `TLE` / `3LE`
- `2LE`
- `OMM XML`
- `OMM KVN`
- `JSON` single-record array payload
- `CSV`

## Dependencies

### Runtime

- [`satellite.js`](https://github.com/shashwatak/satellite-js) `^6.0.1`

### Development

- Rollup
- Jest
- Rollup plugins for CommonJS, JSON, node resolution, and minification

### Demo-only

The repository root demo page uses Cesium in the browser, but Cesium is not a package runtime dependency.

## License

[BSD-3-Clause](LICENSE). See [third-party notices](THIRD_PARTY_NOTICES.md) for the bundled satellite.js license.
