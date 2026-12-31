import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'

const server = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: 'custom',
})
try {
  const { renderPages } = await server.ssrLoadModule('/src/server.tsx')
  const pages = renderPages()
  const template = readFileSync('dist/index.html', 'utf8')
    .replace(/<title>.*?<\/title>/, '')
    .replace(/<meta name="description"[^>]*>/, '')
  for (const { lang, folder, head, body } of pages) {
    const html = template
      .replace('lang="en"', 'lang="' + lang + '"')
      .replace('</head>', () => head + '</head>')
      .replace('<div id="root"></div>', () => '<div id="root">' + body + '</div>')
    mkdirSync('dist/' + folder, { recursive: true })
    writeFileSync('dist/' + folder + 'index.html', html)
  }
  const urls = pages.map(({ url }) => '<url><loc>' + url + '</loc></url>').join('\n')
  writeFileSync(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      urls +
      '\n</urlset>\n',
  )
} finally {
  await server.close()
}
