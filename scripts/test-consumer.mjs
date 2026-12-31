import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import assert from 'node:assert/strict'
import policy from './package-policy.cjs'

const read = path => readFileSync(path, 'utf8')
const pkg = JSON.parse(read('package.json'))
const dep = 'node_modules/satellite.js/'
policy.checkMetadata(pkg, JSON.parse(read('package-lock.json')), JSON.parse(read(dep + 'package.json')),
  read('LICENSE'), read('THIRD_PARTY_NOTICES.md'), read(dep + 'LICENSE.md'))
const expected = ['package.json', 'LICENSE', 'THIRD_PARTY_NOTICES.md', 'README.md', 'README.zh-CN.md',
  'ACCURACY.md', 'TESTING.md', 'PROVENANCE.md',
  pkg.main, pkg.types, 'src/bundle.mjs', 'src/constants.js', 'src/core.js', 'src/index.js',
  'src/runtime.js', 'src/utils.js']
for (const suffix of ['amd.js', 'cjs.js', 'esm.js', 'esm.mjs', 'umd.js']) {
  const file = 'dist/jspredict-dc.' + suffix
  expected.push(file, file + '.map')
}

const dir = mkdtempSync(join(tmpdir(), 'jspredict-consumer-'))
const npm = process.env.npm_execpath
const run = (...args) => execFileSync(process.execPath, args, { cwd: dir, stdio: 'inherit' })
try {
  const [archive] = JSON.parse(execFileSync(process.execPath,
    [npm, 'pack', '--json', '--ignore-scripts', '--pack-destination', dir],
    { encoding: 'utf8' }))
  policy.checkArchive(pkg, archive, expected)
  writeFileSync(join(dir, 'package.json'), '{"name":"sdk-consumer","private":true}')
  for (const name of ['check-package.mjs', 'consumer.mts']) {
    copyFileSync(join('scripts', name), join(dir, name))
  }
  run(npm, 'install', '--ignore-scripts', '--no-audit', '--no-fund', join(dir, archive.filename))
  const installed = join(dir, 'node_modules', pkg.name)
  for (const path of expected) {
    const copy = join(installed, path)
    if (path === 'package.json') assert.deepEqual(JSON.parse(read(copy)), pkg)
    else assert.ok(readFileSync(path).equals(readFileSync(copy)), 'installed bytes differ for ' + path)
  }
  console.log(archive.id, archive.files.length, 'files', archive.integrity)
  run('check-package.mjs')
  run(resolve('node_modules/typescript/bin/tsc'), '--strict', '--noEmit', '--target', 'es2022',
    '--module', 'NodeNext', 'consumer.mts')
  if (process.env.ORBIT_KEEP_ARCHIVE === 'true') {
    mkdirSync('build/candidate', { recursive: true })
    copyFileSync(join(dir, archive.filename), 'build/candidate/orbit.tgz')
    writeFileSync('build/candidate/integrity.txt', archive.integrity + '\n')
  }
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
}
