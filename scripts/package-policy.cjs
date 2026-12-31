const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');

function checkMetadata(pkg, lock, dependency, license, notice, dependencyLicense) {
  const root = lock.packages[''];
  assert.equal(pkg.name, lock.name, 'lockfile name');
  assert.equal(root.name, pkg.name, 'lockfile root name');
  assert.equal(pkg.version, lock.version, 'lockfile version');
  assert.equal(root.version, pkg.version, 'lockfile root version');
  assert.equal(root.license, pkg.license, 'lockfile license');
  assert.equal(pkg.license, 'BSD-3-Clause', 'review project license before changing it');
  // Preserve the complete notice and disclaimer in the original LICENSE.
  assert.equal(createHash('sha256').update(license.replace(/\r\n/g, '\n')).digest('hex'),
    'a88746be2f66d16058f5d2268623a95b27c9bbf676409ed9ef6d8265df837644', 'review LICENSE changes');
  assert.deepEqual(root.dependencies, pkg.dependencies);
  assert.deepEqual(Object.keys(pkg.dependencies), ['satellite.js'], 'review runtime dependency notices');
  const entry = lock.packages['node_modules/satellite.js'];
  assert.equal(entry.version, dependency.version, 'satellite.js version');
  assert.equal(dependency.license, 'MIT', 'satellite.js license');
  const clean = s => s.replace(/\r\n/g, '\n').trim();
  assert.ok(clean(dependencyLicense).length && clean(notice).includes(clean(dependencyLicense)),
    'missing satellite.js license in THIRD_PARTY_NOTICES.md');
}

function checkArchive(pkg, archive, expected) {
  assert.equal(archive.name, pkg.name, 'archive name');
  assert.equal(archive.version, pkg.version, 'archive version');
  const paths = archive.files.map(f => f.path).sort();
  assert.deepEqual(paths, [...expected].sort(), 'unexpected package contents');
  for (const path of [pkg.main, pkg.module, pkg.types, pkg.unpkg, pkg.jsdelivr,
    ...Object.values(pkg.exports['.'])]) {
    assert.ok(paths.includes(path.replace(/^\.\//, '')), 'missing entry ' + path);
  }
}

module.exports = { checkMetadata, checkArchive };
