const { readFileSync } = require('node:fs');
const { checkArchive, checkMetadata } = require('../scripts/package-policy.cjs');
const pkg = require('../package.json');
const lock = require('../package-lock.json');
const dep = require('satellite.js/package.json');
const read = file => readFileSync(file, 'utf8');
const validate = (manifest, notice = read('THIRD_PARTY_NOTICES.md')) =>
  checkMetadata(manifest, lock, dep, read('LICENSE'), notice, read('node_modules/satellite.js/LICENSE.md'));

test('package policy rejects version and license drift and missing notices', () => {
  validate(pkg);
  expect(() => validate({ ...pkg, version: '0.0.0-test' })).toThrow(/version/);
  expect(() => validate({ ...pkg, license: 'MIT' })).toThrow(/license/);
  expect(() => validate(pkg, 'MIT')).toThrow(/satellite.js license/);
});

test('archive policy catches missing declarations and unexpected files', () => {
  const entries = [pkg.main, pkg.module, pkg.types, pkg.unpkg];
  const archive = paths => ({ name: pkg.name, version: pkg.version, files: paths.map(path => ({ path })) });
  checkArchive(pkg, archive(entries), entries);
  expect(() => checkArchive(pkg, archive(entries.filter(x => x !== pkg.types)), entries))
    .toThrow(/package contents/);
  expect(() => checkArchive(pkg, archive([...entries, 'test/orbits.js']), entries))
    .toThrow(/package contents/);
});
