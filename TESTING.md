# SDK validation

Run from the repository root with Node 22, 24 or 26 and npm. The committed reference data allow the tests to run without Python or a live orbit service.

```sh
npm ci --replace-registry-host=always
npm run verify
```

The full command type-checks declarations, rebuilds the bundles, compares tracked outputs against HEAD, runs all Jest suites, installs a local tarball in a temporary consumer, checks both module systems, compiles a strict TypeScript example and runs repeated workloads. npm needs registry access or a populated cache for installation. No publish step is involved.

The workflow retains `build/jest.json` and `build/benchmark.json` for 14 days per Node version. Only a published stable GitHub Release can trigger npm publication. See the [release checklist](https://github.com/DaisySimSpace/orbit/blob/main/RELEASE_CHECKLIST.md).

| Focused command | Evidence |
| --- | --- |
| `npm run test:l1` | Vallado TEME states, TLE epochs, UTC, OMM format equivalence |
| `npm run test:l2` | Independent observation and pass data, ENU reconstruction, grazing cases |
| `npm run test:l3` | Inter-satellite geometry, invalid input, failed propagation and boundaries |
| `npm run test:l4` | Packed ESM, CommonJS, strict TypeScript and output checks for all six examples across both READMEs. Build first. |
| `npm run test:l5` | Long-window completeness and repeatable workloads |

Focused commands select subsets. The full Jest run also checks legacy aliases, examples, source maps and package policy. Run `npm run benchmark` for the six isolated workloads. See [benchmark methodology](BENCHMARK.md) for timer boundaries and memory interpretation.

## Regenerating reference data

Only maintainers updating fixtures need Python. In a clean Python 3.11 virtual environment run

```sh
python -m pip install sgp4==2.25
python scripts/reference/vallado.py
python scripts/reference/events.py
git diff -- test/reference
```

- [Vallado data](test/reference/vallado.json) contain the first seven numerical columns of selected verification rows from `tcppver.out` and the 69-column TLEs from `SGP4-VER.TLE`. The files accompany the Vallado et al. *Revisiting Spacetrack Report #3* verification cases, distributed here via the Python sgp4 2.25 package. The JSON records SHA-256 hashes of the LF-normalized inputs. Each row contains minutes from epoch, TEME x/y/z in km and vx/vy/vz in km/s.
- [Event data](test/reference/events.json) use fixed ISS and BeiDou TLEs, python-sgp4 WGS72 and separate geometry in [events.py](scripts/reference/events.py). The generator imports neither the SDK nor satellite.js. Sample rows contain Unix milliseconds, azimuth and elevation in degrees, and slant range in km. Station triples contain geodetic latitude and longitude in degrees and height in km.
- The event oracle scans at 1 s, bisects sign changes to the first millisecond on the new side and searches for elevation maxima at 100 ms followed by a local 1 ms scan. This grid can miss subsecond events. Dedicated grazing tests in [ground-geometry.test.js](test/ground-geometry.test.js) share SDK TEME positions and independently reconstruct the look angles.

Review source changes, input hashes, event counts and numerical deltas before accepting a fixture update. Never refresh a reference from the implementation under test. See [accuracy limits](ACCURACY.md).
