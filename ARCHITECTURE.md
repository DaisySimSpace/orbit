# Orbit architecture

`@daisyspace/orbit` accepts a single orbital record, a UTC instant or interval, and optional observer coordinates. Its synchronous methods return positions, observations, sampled ephemerides, passes or visibility intervals.

## Entry points

- The CommonJS entry [orbit.js](orbit.js) loads [src/index.js](src/index.js), which exports the public methods and aliases.
- [src/bundle.mjs](src/bundle.mjs) provides the default export to [Rollup](rollup.config.mjs). The ESM entry is `dist/orbit.esm.mjs`. Loading `dist/orbit.umd.js` with a classic browser script exposes `DaisySpaceOrbit`.
- [types/orbit.d.ts](types/orbit.d.ts) declares the SDK interface `OrbitAPI` and input and result types.

## Calculation path

1. [src/utils.js](src/utils.js) validates and normalizes TLE and OMM-family records, converts time inputs and prepares an observer when supplied.
2. The SDK calls satellite.js for SGP4 propagation. A single observation can include the inertial state, geodetic position and station look angles.
3. Ephemeris generation samples successive instants. Pass searches refine elevation crossings and extrema. Mutual visibility tests line segments between satellite positions for Earth obstruction.
4. [src/core.js](src/core.js) exposes the calculations to the public entry point. [src/runtime.js](src/runtime.js) stores per-module iteration limits and logging settings.

See the [usage notes](USAGE.md) for units and exceptions, [accuracy limits](ACCURACY.md) for geometry assumptions and [testing guide](TESTING.md) to reproduce reference checks.
