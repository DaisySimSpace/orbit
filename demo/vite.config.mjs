import { defineConfig } from 'vite'
import { appendFileSync, readFileSync } from 'node:fs'

export default defineConfig({
  base: '/orbit/',
  build: { license: { fileName: 'licenses.txt' } },
  plugins: [
    {
      name: 'bundled-sdk-notices',
      apply: 'build',
      writeBundle() {
        const notices = readFileSync('node_modules/@daisyspace/orbit/THIRD_PARTY_NOTICES.md', 'utf8')
        appendFileSync('dist/licenses.txt', '\n' + notices)
      },
    },
  ],
})
