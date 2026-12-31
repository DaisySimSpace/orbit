const { checkRelease, checkRegistry } = require('../scripts/check-release.cjs');

const release = { id: 7, draft: false, prerelease: false, tag_name: 'v1.2.3' };
const event = { action: 'published', release };
const pkg = { name: '@daisyspace/orbit', version: '1.2.3' };

test('only a published stable Release matching the public candidate passes', () => {
  checkRelease(event, release, pkg);
  expect(() => checkRelease({ ...event, action: 'edited' }, release, pkg)).toThrow();
  for (const change of [{ draft: true }, { prerelease: true }, { tag_name: 'v1.2.4' }]) {
    expect(() => checkRelease({ ...event, release: { ...release, ...change } }, release, pkg)).toThrow();
    expect(() => checkRelease(event, { ...release, ...change }, pkg)).toThrow();
  }
  expect(() => checkRelease(event, { ...release, id: 8 }, pkg)).toThrow();
});

test.each(['1.2.3-rc.1', '1.2.3+build', '01.2.3', '1.2'])('rejects tag for %s', version => {
  const invalid = { ...release, tag_name: 'v' + version };
  expect(() => checkRelease({ ...event, release: invalid }, invalid, { ...pkg, version })).toThrow();
});

test('rejects private packages, a different name and registry overrides', () => {
  for (const change of [{ private: true }, { name: '@daisyspace/other' }, { publishConfig: { tag: 'next' } }]) {
    expect(() => checkRelease(event, release, { ...pkg, ...change })).toThrow();
  }
});

test('latest can advance across numeric versions but cannot be replayed or downgraded', () => {
  const registry = { versions: { '1.2.3': {} }, 'dist-tags': { latest: '1.2.3' } };
  checkRegistry(registry, '1.10.0');
  expect(() => checkRegistry(registry, '1.2.3')).toThrow(/already/);
  expect(() => checkRegistry(registry, '1.2.2')).toThrow(/latest/);
});
