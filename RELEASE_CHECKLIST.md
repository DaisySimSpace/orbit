# Release checklist

## First release candidate

The public GitHub baseline at `41d3ea4` inherited version 3.0.2. The scoped package starts its own series at 1.0.0. The candidate retains `private: true` pending a separate release decision. See the [migration guide](MIGRATION.md) and [draft release notes](CHANGELOG.md).

- [x] The maintainer confirmed creation of the npm organization `daisyspace` and configuration of the GitHub Actions repository secret `NPM_TOKEN` in `DaisySimSpace/orbit`. Verification jobs do not use this secret.
- [ ] Before an authorized release, confirm the publisher's scope access, token validity, expiration and write permissions for the intended package. The configuration record alone cannot verify these. Keep credentials out of build logs, test reports and pull request workflows.

## GitHub migration

- [x] Record the maintainer's GitHub transfer decision and the historical license discrepancy in [source provenance](PROVENANCE.md). Preserve the full LICENSE and third-party notices.
- [x] Confirm the empty destination, create only `main` at `41d3ea4` and verify its 72 commits and file tree in a fresh clone. No old tags were transferred.
- [x] Check [the migration run](https://github.com/DaisySimSpace/orbit/actions/runs/52914779616) on Node 22, 24 and 26. Rerun on the actual release commit before publication.

## Before an npm release

- [ ] Confirm the chosen version of `@daisyspace/orbit` is unused, agree on compatibility and access settings, and document changes since the old package.
- [ ] Review import paths and the inherited v3 API. Explain propagation failures, invalid numeric input, sampling resolution, explicit iteration limits and the automatic reset in the release notes.
- [ ] Confirm the release owner has resolved the licensing questions. Check the registry metadata, bundled dependencies, source maps, copyright, runtime dependency versions and notices.
- [x] Set the package and both lockfile version fields to the agreed 1.0.0 and keep publication disabled.
- [ ] After release approval, review removal of `private`, update the candidate wording in both READMEs and TESTING.md, and finalize the changelog.
- [ ] From a clean checkout run `npm ci --replace-registry-host=always` and `npm run verify`. Require passing Node 22, 24 and 26 checks. Review the [numerical bounds](ACCURACY.md), JSON reports and [benchmark](BENCHMARK.md). Inspect any changed test data or tolerances.
- [ ] Verify the 26-file archive against the reviewed manifest, check TypeScript and both runtime entry points, and record the exact commit, archive integrity and release notes. Do not include demo assets, test data or local reports.
- [ ] Treat Git pushes, new tags and npm publication as separate authorized operations. This repository's verification workflow performs none of them.

## What triggers npm publication

Publishing a stable GitHub Release in `DaisySimSpace/orbit` starts [the publish workflow](.github/workflows/publish.yml). Treat that action as authorization to publish to npm once the package is enabled. Branch pushes, tag pushes, pull requests, manual verification, drafts, prereleases and edits do not publish. The workflow listens only to `release.published`. Do not rely on editing a prerelease to initiate publication.

1. Use a reviewed commit on the default branch and a tag matching `vX.Y.Z` and the package version exactly. Confirm the repository controls who can publish Releases and modify tagged workflows.
2. The workflow reruns [verification](.github/workflows/verify.yml) on all three Node versions. The Node 24 job retains the exact tarball installed by the consumer test and its npm integrity value for one day.
3. After all checks pass, a separate job rechecks the Release, tag commit, default branch ancestry, tarball integrity and manifest. A private package, unexpected package name or publish configuration, duplicate version or rollback of `latest` blocks publication. Review failed runs before retrying. If the artifact expired, rerun verification as part of the full workflow.
4. Only the final step receives `NPM_TOKEN`. It publishes the tested tarball to the public npm registry with public access, the `latest` tag and lifecycle scripts disabled. A published GitHub Release can exist even if npm publication failed.

## After an authorized release

- [ ] Check the registry version, license, tarball integrity and Git revision. Install the published artifact in a fresh consumer and repeat import and type checks. Document discrepancies before promoting the release.
