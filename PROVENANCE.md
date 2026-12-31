# Source and distribution record

Checked on 2026-12-31. This record tracks what was distributed. It does not grant a new license or establish the intent of contributors.

## SDK history

- The first commit, `a51cccd` (2015-11-03), credits Roshan Jobanputra and Spire Global Inc. Both the original `jspredict.js` header and [LICENSE](LICENSE) contain Spire's copyright, three redistribution conditions and disclaimer. The same commit declares MIT in package.json and bower.json.
- The Git blob for LICENSE is `eb06df1d9fbb9ad73d55378b32671f74b11e20f0` at the first commit, tag v3.0.2 and the M3 baseline. The upstream [nsat/jspredict license](https://github.com/nsat/jspredict/blob/main/LICENSE) had that same blob on review. Its [manifest](https://github.com/nsat/jspredict/blob/main/package.json) also stated MIT.
- The original header lists PREDICT, PyPredict and Python-SGP4 as background and satellite.js and Moment as dependencies. Retain those credits in the history. The header alone cannot establish which upstream code was copied. The old vendored satellite.js was removed in `f8b2b66`. Spire's inline header disappeared in `80ebe8a`. The standalone LICENSE remained.
- [fanqie/jspredict-dc](https://github.com/fanqie/jspredict-dc) changed its local manifest to BSD-3-Clause in `9f72c46`. Preserve the license text, conditions, disclaimer, history and attribution through the move to DaisySimSpace/orbit. No endorsement by earlier authors is implied.

## Published package and migration scope

`jspredict-dc@3.0.2` reports gitHead `8b7ed2256038b7a8254cd74a48b68fa694b7361f`, matching the old v3.0.2 tag. The public registry and extracted manifest both say MIT. The tarball contains the same Spire LICENSE after normalizing line endings. Its verified registry integrity is

```
sha512-vn2KU5rzt438lZCzzgTGEoelZIsYWqmlIUJ9uyr0zOAvzXwy1kpf5wS0KFYxt5nOYVb91hPbYhD6Ux/cToxETg==
```

The local migration preserves the source history and existing declared BSD-3-Clause terms. Before public redistribution, record a maintainer review of the conflicting metadata, upstream provenance and terms for contributed changes. Seek clarification from the relevant rights holders where needed. Do not infer dual licensing from conflicting fields or reuse the old publication as a new release.

## Other material

- The only current direct runtime dependency, satellite.js 6.0.2 in the lockfile, is MIT. [Third-party notices](THIRD_PARTY_NOTICES.md) include its full installed license. Check the installed version and bundled code on every release.
- The project owner confirmed on 2026-12-31 that all five JPEGs under `static/earth/` introduced in `f80afd2` were produced by their team and may migrate with the full history. These tiles and the historical demo are excluded from the SDK package.
- [TESTING.md](TESTING.md) documents the numerical data extracted from python-sgp4 2.25 and independently generated events. These tests, generators and datasets stay outside the npm tarball. Keep provenance and review redistribution terms when sharing fixtures.
