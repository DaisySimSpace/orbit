# Numerical validation scope

The results below describe agreement on the [committed test inputs](test/reference). They provide no bound on real spacecraft position error. Element age, maneuvers, atmospheric drag and model limitations can dominate propagation error.

## Propagation and time

The L1 dataset contains 106 TEME states for six catalog IDs. Cases 00005 and 06251 exercise the near-Earth path. Cases 04632, 08195, 14128 and 24208 cover deep-space paths including negative time and resonant orbits. The selected offsets span -5184 through +4320 minutes across the cases.

| Path | Largest position difference | Largest velocity difference |
| --- | ---: | ---: |
| satellite.js at exact minutes from epoch | 0.00000727 m | 0.000000771 m/s |
| SDK observeAt at nearest UTC millisecond | 3.630 m | 0.003574 m/s |

These are Euclidean differences against the original verification states using Node 22.22.3 and satellite.js 6.0.2. The first check isolates the dependency, with tolerances of 0.001 m and 0.00001 m/s. The second includes TLE parsing and conversion through JavaScript Date. Its tolerance adds speed times the rounding interval for position and 11 m/s squared times that interval for velocity. The interval includes the actual epoch rounding plus 0.08 ms for Julian date arithmetic. These are regression thresholds for this dataset.

Use integer Unix milliseconds, Date objects or ISO strings with Z or a numeric UTC offset. The tests round reference instants to the nearest millisecond before calling the SDK. Date itself truncates extra fractional digits. No separate leap second is represented. The tested ISO leap-second input raises an error. Avoid zone-free local date-time strings.

## Geometry and events

The independent generator uses a second SGP4 implementation of the same model. It computes sidereal rotation using UTC as an approximation for UT1, geodetic WGS84 stations, local east/north/up components and geometric elevation. It omits polar motion, refraction, terrain and antenna masks beyond the specified elevation threshold.

| Quantity | Regression tolerance |
| --- | --- |
| Azimuth and elevation | 0.001 degree each |
| Slant range | 1 m |
| Rise or set | 250 ms |
| Duration | 500 ms |
| Peak time and elevation | 2.5 s and 0.1 degree |
| Mutual visibility | One requested sampling step, allowing 1 ms of boundary rounding |

Across 11 ISS passes at two stations, the largest observed rise/set difference was 115 ms. The largest peak time and elevation differences were 2.268 s and 0.0677 degrees. Ordinary peak sampling can be spaced up to five seconds apart. Peaks and dips between coarse samples depend on local extremum refinement. Very short events can still be missed.

The two GEO scenarios cover continuous visibility and continuous obstruction for the selected spans. The ISS/GEO link oracle uses the distance from Earth's center to the line segment and a spherical radius of 6378.137 km. The SDK reports sampled transitions. Five reference windows are checked at 1 s and 10 s steps. Neither geometric test establishes optical visibility or radio link availability.

See [TESTING.md](TESTING.md) for commands and fixture provenance.
