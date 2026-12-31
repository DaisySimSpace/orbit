// Runs without npm credentials or installed dependencies in the release job.
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const { readFileSync } = require('node:fs');

const stable = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

function checkRelease(event, current, pkg) {
  assert.equal(event.action, 'published');
  assert.equal(pkg.name, '@daisyspace/orbit');
  assert.ok(pkg.private === false || pkg.private === undefined, 'publication is disabled');
  assert.equal(pkg.publishConfig, undefined, 'review publishConfig before changing publication policy');
  assert.match(pkg.version, stable);
  assert.equal(event.release.id, current.id);
  for (const release of [event.release, current]) {
    assert.equal(release.draft, false);
    assert.equal(release.prerelease, false);
    assert.equal(release.tag_name, 'v' + pkg.version);
  }
}

function checkRegistry(registry, version) {
  assert.ok(!Object.hasOwn(registry.versions, version), 'version already published');
  const latest = registry['dist-tags'].latest;
  if (latest === undefined) return;
  assert.match(latest, stable);
  const old = latest.split('.').map(BigInt);
  const next = version.split('.').map(BigInt);
  const i = next.findIndex((n, index) => n !== old[index]);
  assert.ok(i >= 0 && next[i] > old[i], 'refusing to move latest backwards');
}

async function main() {
  const { GITHUB_EVENT_PATH, GITHUB_SHA, GITHUB_REF } = process.env;
  const event = JSON.parse(readFileSync(GITHUB_EVENT_PATH, 'utf8'));
  const current = JSON.parse(readFileSync('release.json', 'utf8'));
  const run = (cmd, ...args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim();
  const archive = 'candidate/orbit.tgz';
  const integrity = 'sha512-' + createHash('sha512').update(readFileSync(archive)).digest('base64');
  assert.equal(integrity, readFileSync('candidate/integrity.txt', 'utf8').trim());
  const pkg = JSON.parse(run('tar', '-xOzf', archive, 'package/package.json'));
  checkRelease(event, current, pkg);
  assert.deepEqual(pkg, JSON.parse(readFileSync('source/package.json', 'utf8')));
  const ref = 'refs/tags/' + current.tag_name;
  assert.equal(GITHUB_REF, ref);
  assert.equal(run('git', '-C', 'source', 'rev-parse', 'HEAD'), GITHUB_SHA);
  assert.equal(run('git', '-C', 'source', 'rev-parse', ref + '^{commit}'), GITHUB_SHA);
  run('git', '-C', 'source', 'merge-base', '--is-ancestor', GITHUB_SHA,
    'refs/remotes/origin/' + event.repository.default_branch);

  const response = await fetch('https://registry.npmjs.org/@daisyspace%2Forbit',
    { signal: AbortSignal.timeout(15000), redirect: 'error' });
  if (response.status !== 404) {
    assert.equal(response.status, 200, 'cannot check npm versions');
    checkRegistry(await response.json(), pkg.version);
  }
  console.log(pkg.name, pkg.version, GITHUB_SHA, integrity);
}

module.exports = { checkRelease, checkRegistry };
if (require.main === module) main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
