# Changelog

## 1.0.0 (unreleased)

Orbit provides satellite tracking, ephemeris generation, pass prediction and line-of-sight analysis for JavaScript and TypeScript. See the [quick start](README.md#quick-start) and [input and result conventions](USAGE.md).

### Package entry points

- Import the default SDK from `@daisyspace/orbit` or use `require` with the same package name. TypeScript users can import the `OrbitAPI` interface.
- Direct file consumers should update references to `orbit.js`, `dist/orbit.*` and `types/orbit.d.ts`. The UMD browser global is `DaisySpaceOrbit`.

### Calculation changes

- Ground windows use local horizon crossings, including long GEO observations. Search refinement covers intervening peaks and dips.
- Empty and reversed search ranges are rejected. Zero pass limits return no passes and zero-duration contacts no longer consume the limit.
- Malformed TLEs, invalid numeric arguments and non-advancing sampling intervals fail explicitly. Propagation failure during a search raises an error.
- Satellite visibility scans validate step sizes. Both window APIs use bounded automatic budgets and honor explicit limits. `setIterationLimit('auto')` restores automatic selection.

### Verification and distribution

- Added 106 Vallado reference states across six orbits, separate event references, boundary regressions, packed ESM and CommonJS consumers, strict TypeScript checks and six repeatability benchmarks.
- Preserved the original Spire license and third-party notices. [Provenance](PROVENANCE.md) records the historical discrepancy with the old npm metadata.
- Stable GitHub Release publication is the sole configured npm trigger. Review the [release checklist](RELEASE_CHECKLIST.md) before enabling it.
