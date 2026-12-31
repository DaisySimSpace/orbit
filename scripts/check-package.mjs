// Run inside an isolated consumer after installing the npm pack tarball.
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join } from 'node:path'
import esm from '@daisyspace/orbit'

const require = createRequire(import.meta.url)
const cjs = require('@daisyspace/orbit')
const manifest = require('@daisyspace/orbit/package.json')
const root = dirname(require.resolve('@daisyspace/orbit/package.json'))
assert.equal(manifest.name, '@daisyspace/orbit')
assert.equal(basename(dirname(dirname(root))), 'node_modules', 'Expected a packed installation')
assert.equal(manifest.license, 'BSD-3-Clause')
assert.ok(manifest.dependencies['satellite.js'])
for (const path of [
  manifest.main, manifest.module, manifest.types, manifest.unpkg,
  'dist/jspredict-dc.cjs.js', 'dist/jspredict-dc.amd.js',
  'LICENSE', 'THIRD_PARTY_NOTICES.md',
]) {
  assert.ok(existsSync(join(root, path)), 'Missing ' + path)
}
assert.deepEqual(Object.keys(esm).sort(), Object.keys(cjs).sort())

const tle = [
  '1 36287U 10001A   26109.85363417 -.00000277  00000+0  00000+0 0  9998',
  '2 36287   4.1565  60.5521 0003675 290.8249 304.3778  1.00271515 59584',
].join('\n')
const args = [tle, [0, 0, 0], '2026-04-20T08:27:14Z']
const observed = cjs.observeAt(...args)
assert.ok(Number.isFinite(observed.elevation))
assert.deepEqual(esm.observeAt(...args), observed)
const start = Date.parse(args[2])
for (const api of [esm, cjs]) {
  const query = [tle, [0, 90, 0], start, start + 90000]
  api.setIterationLimit(2)
  assert.throws(() => api.visibilityWindows(...query), /iteration limit/i)
  assert.throws(() => api.setMax(0.1), RangeError)
  assert.equal(api.setMax(), 2)
  assert.equal(api.setMax('auto'), 99999)
  assert.deepEqual(api.groundVisibilityWindows(...query), [[start, query[3]]])
  assert.deepEqual(api.transits(...query, 0, 0), [])
  assert.throws(() => api.findTransits(...query, NaN), RangeError)
  assert.throws(() => api.ephemeris(...query, 0.1), RangeError)
}
console.log('Verified packed ESM and CommonJS entry points for', manifest.version)
