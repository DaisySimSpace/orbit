# Release checklist

## Local migration status

The package remains private. Version 3.0.2 identifies the inherited source baseline. No release of the scoped package is implied. Automated checks validate the candidate files and runtime behavior. They do not establish licensing authority or permission to publish.

- [x] The maintainer confirmed creation of the npm organization `daisyspace` and configuration of the GitHub Actions repository secret `NPM_TOKEN` in `DaisySimSpace/orbit`. Verification jobs do not use this secret.
- [ ] Before an authorized release, confirm the publisher's scope access, token validity, expiration and write permissions for the intended package. The configuration record alone cannot verify these. Keep credentials out of build logs, test reports and pull request workflows.

## Before sharing the Git history

- [ ] Review [source provenance](PROVENANCE.md), the original Spire notice, legacy MIT metadata, contributed changes, archived assets and numerical fixture terms. Record the decision and supporting evidence. Retain the full LICENSE and third-party notices.
- [ ] Verify the intended destination is DaisySimSpace/orbit. Recheck the remote head before transfer. Keep all existing commits, inspect any new remote history and avoid force pushes. Leave historical tags with the original project.
- [ ] Obtain explicit approval for external transfer. Review CI results on the exact candidate once available.

## Before an npm release

- [ ] Confirm the chosen version of `@daisyspace/orbit` is unused, agree on compatibility and access settings, and document changes since the old package.
- [ ] Review import paths and the inherited v3 API. Explain propagation failures, invalid numeric input, sampling resolution, explicit iteration limits and the automatic reset in the release notes.
- [ ] Confirm the release owner has resolved the licensing questions. Check the registry metadata, bundled dependencies, source maps, copyright, runtime dependency versions and notices.
- [ ] Only after release approval, review any change to `private` and update package and lockfile versions together. Keep the local migration private in the meantime.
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
