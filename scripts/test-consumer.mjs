import { execFileSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'jspredict-consumer-'))
const npm = process.env.npm_execpath
const run = (...args) => execFileSync(process.execPath, args, { cwd: dir, stdio: 'inherit' })
try {
  const archive = execFileSync(process.execPath,
    [npm, 'pack', '--silent', '--ignore-scripts', '--pack-destination', dir],
    { encoding: 'utf8' }).trim()
  writeFileSync(join(dir, 'package.json'), '{"name":"sdk-consumer","private":true}')
  for (const name of ['check-package.mjs', 'consumer.mts']) {
    copyFileSync(join('scripts', name), join(dir, name))
  }
  run(npm, 'install', '--ignore-scripts', '--no-audit', '--no-fund', join(dir, archive))
  run('check-package.mjs')
  run(resolve('node_modules/typescript/bin/tsc'), '--strict', '--noEmit', '--target', 'es2022',
    '--module', 'NodeNext', 'consumer.mts')
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 3 })
}
