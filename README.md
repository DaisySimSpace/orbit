<a href="https://daisysimspace.github.io/orbit/"><img src="https://raw.githubusercontent.com/DaisySimSpace/orbit/main/demo/public/logo-light.png" width="100" height="100" alt="DaisySpace"></a>

# @daisyspace/orbit

**[Try Orbit · Replay an ISS pass over Beijing](https://daisysimspace.github.io/orbit/)**

**Predict when a satellite will pass over a ground station, where to point an antenna, and how long the satellite will stay above the horizon.**

Orbit is a JavaScript and TypeScript toolkit for satellite tracking and pass prediction. Give it a TLE or OMM record, a location and a UTC time range. It uses [satellite.js](https://github.com/shashwatak/satellite-js) for SGP4 propagation and handles coordinate conversion, sampling and pass searches for you.

[简体中文](README.zh-CN.md) · [Quick start](#quick-start) · [TypeScript](#typescript) · [API index](#all-exported-apis) · [Accuracy](ACCURACY.md)

| Build | Call | Result |
| --- | --- | --- |
| Ground station schedule | `findTransits` | Rise, set, duration and peak elevation above a chosen mask |
| Antenna pointing display | `observeAt` | Azimuth, elevation and slant range at a given instant |
| Satellite map | `ephemeris` | Time-stamped latitude, longitude and altitude samples |
| Line-of-sight analysis | `visibilityWindows`, `satelliteVisibilityWindows` | Time intervals above the local horizon or clear of Earth between satellites |

## Quick start

**When does the ISS first cross 10° elevation over Beijing on April 21, 2026 UTC?** The sample below uses fixed orbital data so you can reproduce the result offline after installation.

Install the [npm package](https://www.npmjs.com/package/@daisyspace/orbit) in your project.

```bash
npm install @daisyspace/orbit
```

### JavaScript (ES modules)

Save as `passes.mjs` in your project and run `node passes.mjs`. The station tuple is latitude and longitude in degrees, then altitude in kilometers. The last two arguments request a 10° threshold and one pass.

```js
import orbit from '@daisyspace/orbit'

const tle = [
  '1 25544U 98067A   26111.20666667  .00010600  00000+0  19000-3 0  9999',
  '2 25544  51.6416 160.4574 0004684  38.4897 102.1035 15.50271675444747',
].join('\n')
const beijing = [39.9042, 116.4074, 0.05]
const start = '2026-04-21T00:00:00Z'
const end = '2026-04-22T00:00:00Z'

const [pass] = orbit.findTransits(tle, beijing, start, end, 10, 1)
if (pass) {
  console.log(new Date(pass.start).toISOString(), new Date(pass.end).toISOString())
  console.log(pass.maxElevation.toFixed(1) + '°')
}
```

```text
2026-04-21T15:21:35.156Z 2026-04-21T15:28:13.125Z
74.5°
```

The ISS stays above 10° for about 6 minutes 38 seconds. These are geometric predictions. Daylight, clouds and local obstructions affect whether you can see it.

### TypeScript

Which elevation and range would the station measure during that pass? Save as `observe.mts`. The package includes its own declarations. Import the SDK as the default export and use type-only imports for data structures. Propagation can return `null`, and station measurements are optional.

```ts
import orbit, { type ObserverLocation, type ObserveResult } from '@daisyspace/orbit'

const tle = [
  '1 25544U 98067A   26111.20666667  .00010600  00000+0  19000-3 0  9999',
  '2 25544  51.6416 160.4574 0004684  38.4897 102.1035 15.50271675444747',
].join('\n')
const station: ObserverLocation = [39.9042, 116.4074, 0.05]
const time = '2026-04-21T15:24:51.025Z'
const point: ObserveResult | null = orbit.observeAt(tle, station, time)

if (point?.elevation == null || point.rangeSat == null) {
  throw new Error('Station observation unavailable')
}
console.log(point.elevation.toFixed(1) + '°', point.rangeSat.toFixed(1) + ' km')
```

```bash
npx tsc --strict --target ES2022 --module NodeNext observe.mts
node observe.mjs
```

```text
74.3° 431.1 km
```

### CommonJS

Save as `period.cjs` and run `node period.cjs` to estimate the period of a circular orbit at a radius of 7,000 km from Earth's center.

```js
const orbit = require('@daisyspace/orbit')

const seconds = orbit.orbitalPeriodFromCartesian3([7000, 0, 0])
console.log((seconds / 60).toFixed(1) + ' min')
```

```text
97.1 min
```

### Build from source

```bash
git clone https://github.com/DaisySimSpace/orbit.git
cd orbit
npm ci --replace-registry-host=always
npm run build
```

Run `npm pack --ignore-scripts` at the repository root. In your application, run `npm install /path/to/daisyspace-orbit-1.0.0.tgz` using the generated file's actual path. Use the same imports shown above. A browser loading `dist/orbit.umd.js` as a classic script can access `DaisySpaceOrbit`.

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

Use these helpers to normalize or inspect a record.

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
- `getPositionByTime(...)` alias

Returns a single observation result at one UTC instant. When an observer location is provided, the result also includes azimuth, elevation, range, and doppler.
`observerLocation` object input also supports `altMeters` / `altitudeMeters` / `heightMeters`.

### Ephemeris

- `ephemeris(source, observerLocation, start, end, interval?)`
- `getEphemeris(...)` alias

Generates repeated observations across a time window.

The ephemeris interval and diagnostic `scanStepMs` must convert to a finite duration of at least 1 ms or they throw `RangeError`. Use whole milliseconds for matching grids. Ephemeris converts each step to a Date and excludes the end time. Diagnostics accumulate fractional steps and include the end if the grid reaches it.

### Transit prediction

- `findTransits(source, observerLocation, start, end, minElevation?, maxTransits?)`
- `transits(...)` alias
- `findTransitsDebug(source, observerLocation, start, end, minElevation?, maxTransits?, options?)`
- `transitSegment(source, observerLocation, start, end)`
- `getTransitSegment(...)` alias

Finds visible passes for a ground observer.

`minElevation` defaults to 4 degrees. Finite negative angles are supported. Non-finite values and numeric strings throw `RangeError`.

`findTransitsDebug` reports the highest elevation observed during both the pass search and the diagnostic scan. `sampledPoints` counts only the diagnostic grid at `scanStepMs`. The search checks local peaks and dips between 30-second samples. It assumes one extremum per refinement bracket and cannot guarantee detection of every grazing pass or gap.

### Visibility windows

- `visibilityWindows(source, observerLocation, start, end)`
- `getVisibilityWindows(...)` alias
- `groundVisibilityWindows(source, observerLocation, start, end)`
- `getGroundVisibilityWindows(...)` alias
- `satelliteVisibilityWindows(source1, source2, start, end, stepSeconds?)`
- `getSatelliteVisibilityWindows(...)` alias

Ground windows use the local horizon. Mutual windows use Earth obstruction. Supply a finite positive step in seconds for satellite pairs.

Pass and visibility searches throw an `Error` if a required propagation fails, including during diagnostics. With no passes, `findTransits` returns an empty array and `transitSegment` returns `null`. Single-time `observeAt` still returns `null` on propagation failure.

### Orbital period

- `orbitalPeriodFromOrbitSource(source)`
- `orbitalPeriodFromTle(...)` alias
- `orbitalPeriodFromCartesian3([x, y, z])`
- `getOrbitalPeriodByTle(...)` alias
- `getOrbitalPeriodByCartesian3(...)` alias

Estimates orbital period from the input orbit or from a Cartesian radius.

### Runtime config

- `setIterationLimit(max)`
- `setMax(max)` alias
- `printIntervalInfo(open)`
- `setDebugIntervalLogging(open)` alias

Use `setIterationLimit('auto')` to restore automatic ground and satellite window budgets (up to 1,000,000 scan iterations) and the default 99,999 for other searches. The getter always returns a number. Writing back `99999` sets an explicit limit even when that number came from the getter. The alias `setMax` behaves identically.

These functions control the iterative search behavior and the optional debug logging.
Numeric iteration limits must be finite and at least 1. Fractions are rounded down. Invalid limits throw `RangeError` without changing the previous setting.

`findTransits`, `transits` and `findTransitsDebug` default to `DEFAULT_MAX_TRANSITS = 100`. Set `maxTransits` to a non-negative integer. Zero returns no passes, including any pass already in progress. Fractional limits throw `RangeError`. Only positive-duration passes count toward the limit.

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
| `getPositionByTime(...)` | Alias of `observeAt`. |
| `ephemeris(source, observerLocation, start, end, interval?)` | Sample observations across a time span. |
| `getEphemeris(...)` | Alias of `ephemeris`. |
| `findTransits(...)` | Search visible passes over a time span. |
| `transits(...)` | Alias of `findTransits`. |
| `findTransitsDebug(...)` | Search passes and return diagnostics for no-pass troubleshooting. |
| `transitSegment(...)` | Find a single pass segment within a window. |
| `getTransitSegment(...)` | Alias of `transitSegment`. |
| `visibilityWindows(...)` | Return observer visibility windows as `[startMs, endMs]` pairs. |
| `getVisibilityWindows(...)` | Alias of `visibilityWindows`. |
| `groundVisibilityWindows(...)` | Explicitly named observer visibility windows API (same behavior as `visibilityWindows`). |
| `getGroundVisibilityWindows(...)` | Alias of `groundVisibilityWindows`. |
| `satelliteVisibilityWindows(...)` | Return mutual visibility windows between two satellites. |
| `getSatelliteVisibilityWindows(...)` | Alias of `satelliteVisibilityWindows`. |
| `orbitalPeriodFromOrbitSource(source)` | Estimate orbital period from any supported orbit source. |
| `orbitalPeriodFromTle(...)` | Alias of `orbitalPeriodFromOrbitSource`. |
| `orbitalPeriodFromCartesian3([x, y, z])` | Estimate orbital period from a radius vector. |
| `getOrbitalPeriodByTle(...)` | Alias of `orbitalPeriodFromOrbitSource`. |
| `getOrbitalPeriodByCartesian3(...)` | Alias of `orbitalPeriodFromCartesian3`. |
| `setIterationLimit(max)` | Set the maximum number of iterations used by search routines. |
| `setMax(max)` | Alias of `setIterationLimit`. |
| `printIntervalInfo(open)` | Enable or disable interval logging. |
| `setDebugIntervalLogging(open)` | Alias of `printIntervalInfo`. |

## Validation and licensing

See the [validation methods](TESTING.md) and [accuracy limits](ACCURACY.md) for reference data, error bounds and sampling assumptions. For current predictions, supply recent orbital elements.

[BSD-3-Clause](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md) · [Source record](PROVENANCE.md)
