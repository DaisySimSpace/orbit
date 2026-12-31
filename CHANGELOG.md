# Changelog

## 1.0.0 (unreleased)

First planned release of `@daisyspace/orbit`. The new package starts its own version series and inherits the public API from `jspredict-dc@3.0.2`. See the [migration guide](MIGRATION.md) for updated imports, a GEO example and caller-visible behavior changes.

### Calculation changes

- Ground windows use local horizon crossings, including long GEO observations. Search refinement covers intervening peaks and dips.
- Empty and reversed search ranges are rejected. Zero pass limits return no passes and zero-duration contacts no longer consume the limit.
- Malformed TLEs, invalid numeric arguments and non-advancing sampling intervals fail explicitly. Propagation failure during a search raises an error.
- Satellite visibility scans validate step sizes. Both window APIs use bounded automatic budgets and honor explicit limits. `setIterationLimit('auto')` restores automatic selection.

### Verification and distribution

- Added 106 Vallado reference states across six orbits, separate event references, boundary regressions, packed ESM and CommonJS consumers, strict TypeScript checks and six repeatability benchmarks.
- Preserved the original Spire license and third-party notices. [Provenance](PROVENANCE.md) records the historical discrepancy with the old npm metadata.
- Stable GitHub Release publication is the sole configured npm trigger. Review the [release checklist](RELEASE_CHECKLIST.md) before enabling it.
