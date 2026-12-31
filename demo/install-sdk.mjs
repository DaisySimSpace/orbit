import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const cache = resolve('.cache')
mkdirSync(cache, { recursive: true })
const npm = (cwd, ...args) =>
  execFileSync(process.execPath, [process.env.npm_execpath, ...args, '--ignore-scripts'], {
    cwd,
    encoding: 'utf8',
  })
const [archive] = JSON.parse(npm('..', 'pack', '--json', '--pack-destination', cache))
console.log(archive.id, archive.integrity)
npm(
  '.',
  'install',
  '--prefer-offline',
  '--no-audit',
  '--no-fund',
  '--no-save',
  resolve(cache, archive.filename),
)
for (const { path } of archive.files) {
  if (!readFileSync('../' + path).equals(readFileSync('node_modules/@daisyspace/orbit/' + path))) {
    throw new Error('Package does not match checkout: ' + path)
  }
}
