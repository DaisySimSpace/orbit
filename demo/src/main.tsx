import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import { href, pages } from './pages'
import './style.css'

const zh = location.pathname.startsWith(import.meta.env.BASE_URL + 'zh/')
const legacy = pages.find((r) => '#' + r.key === location.hash)
const page = pages.find((r) => href(r, zh) === location.pathname) ?? pages[0]
const root = document.getElementById('root')!
if (legacy) {
  location.replace(href(legacy, zh))
} else if (root.hasChildNodes()) {
  hydrateRoot(root, <App page={page} zh={zh} />)
} else {
  document.documentElement.lang = zh ? 'zh-CN' : 'en'
  document.title = page.title[zh ? 1 : 0] + ' | Orbit by DaisySpace'
  createRoot(root).render(<App page={page} zh={zh} />)
}
