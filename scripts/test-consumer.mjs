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
  const file = 'dist/orbit.' + suffix
  expected.push(file, file + '.map')
}

const dir = mkdtempSync(join(tmpdir(), 'orbit-consumer-'))
const npm = process.env.npm_execpath
const run = (...args) => execFileSync(process.execPath, args, { cwd: dir, stdio: 'inherit' })
const tsc = resolve('node_modules/typescript/bin/tsc')
const flags = ['--strict', '--target', 'ES2022', '--module', 'NodeNext']

function checkExamples(installed, file) {
  const doc = read(join(installed, file)).replace(/\r\n/g, '\n')
  const blocks = [...doc.matchAll(/^```(js|ts|text)\n([\s\S]*?)\n```$/gm)]
  assert.deepEqual(blocks.map(match => match[1]), ['js', 'text', 'ts', 'text', 'js', 'text'], file)
  for (const [index, name] of ['passes.mjs', 'observe.mts', 'period.cjs'].entries()) {
    writeFileSync(join(dir, name), blocks[2 * index][2])
    if (name.endsWith('.mts')) run(tsc, ...flags, name)
    const output = execFileSync(process.execPath, [name.replace(/\.mts$/, '.mjs')], {
      cwd: dir, encoding: 'utf8', timeout: 10000,
    })
    assert.equal(output.trim().replace(/\r\n/g, '\n'), blocks[2 * index + 1][2], file + ' ' + name)
  }
  console.log('Verified ESM, TypeScript and CommonJS examples in', file)
}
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
  run(tsc, ...flags, '--noEmit', 'consumer.mts')
  for (const file of ['README.md', 'README.zh-CN.md']) checkExamples(installed, file)
  if (process.env.ORBIT_KEEP_ARCHIVE === 'true') {
    mkdirSync('build/candidate', { recursive: true })
    copyFileSync(join(dir, archive.filename), 'build/candidate/orbit.tgz')
    writeFileSync('build/candidate/integrity.txt', archive.integrity + '\n')
  }
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
}
