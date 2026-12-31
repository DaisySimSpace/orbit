# Source and distribution record

Checked on 2026-12-31. This record tracks what was distributed. It does not grant a new license or establish the intent of contributors.

## SDK history

- The first commit, `a51cccd` (2015-11-03), credits Roshan Jobanputra and Spire Global Inc. Both the original [source header](https://github.com/DaisySimSpace/orbit/tree/a51cccdbb1c8f7894e77bc894e0ef78ca8212303) and [LICENSE](LICENSE) contain Spire's copyright, three redistribution conditions and disclaimer. The same commit declares MIT in package.json and bower.json.
- The Git blob for LICENSE is `eb06df1d9fbb9ad73d55378b32671f74b11e20f0` at the first commit, `8b7ed22` and `bf8df6b`. The upstream review found the same license text alongside an MIT manifest.
- The original header lists PREDICT, PyPredict and Python-SGP4 as background and satellite.js and Moment as dependencies. Retain those credits in the history. The header alone cannot establish which upstream code was copied. The old vendored satellite.js was removed in `f8b2b66`. Spire's inline header disappeared in `80ebe8a`. The standalone LICENSE remained.
- Commit `9f72c46` aligned the manifest with the BSD-3-Clause LICENSE. Preserve the license text, conditions, disclaimer, history and attribution. No endorsement by earlier authors is implied.

## Historical distribution evidence

The earlier npm archive records gitHead `8b7ed2256038b7a8254cd74a48b68fa694b7361f`. The public registry and extracted manifest both say MIT. The tarball contains the same Spire LICENSE after normalizing line endings. Its verified registry integrity is

```
sha512-vn2KU5rzt438lZCzzgTGEoelZIsYWqmlIUJ9uyr0zOAvzXwy1kpf5wS0KFYxt5nOYVb91hPbYhD6Ux/cToxETg==
```

The maintainer approved transferring the full history with the existing BSD-3-Clause LICENSE, attribution and this discrepancy record. The initial [DaisySimSpace/orbit main commit](https://github.com/DaisySimSpace/orbit/commit/41d3ea402e86f5540654af228ac8f4c9783d140a) preserves all 66 commits through `bf8df6b`, followed by six migration commits. Historical tags stayed with the original project.

The GitHub transfer did not approve npm publication or resolve the historical metadata conflict. Review upstream provenance and terms for contributed changes before distributing the npm package. Seek clarification from the relevant rights holders where needed. Do not infer dual licensing from conflicting fields.

## Other material

- The only current direct runtime dependency, satellite.js 6.0.2 in the lockfile, is MIT. [Third-party notices](THIRD_PARTY_NOTICES.md) include its full installed license. Check the installed version and bundled code on every release.
- The project owner confirmed on 2026-12-31 that all five JPEGs under `static/earth/` introduced in `f80afd2` were produced by their team and may migrate with the full history. These tiles and the historical demo are excluded from the SDK package.
- [TESTING.md](TESTING.md) documents the numerical data extracted from python-sgp4 2.25 and independently generated events. These tests, generators and datasets stay outside the npm tarball. Keep provenance and review redistribution terms when sharing fixtures.
