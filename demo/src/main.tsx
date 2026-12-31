import { useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { version } from '@daisyspace/orbit/package.json'
import { Language, repo } from './common'
import { Passes } from './Passes'
import { Observer, Visibility, Ephemeris, Explorer } from './Tools'
import './style.css'

const routes = [
  ['passes', 'Passes', '过境预测', Passes],
  ['observer', 'Observer', '卫星观测', Observer],
  ['visibility', 'Visibility', '可见窗口', Visibility],
  ['ephemeris', 'Ephemeris', '星历采样', Ephemeris],
  ['data', 'Orbit data', '轨道数据', Explorer],
] as const
const active = () => routes.find((r) => r[0] === location.hash.slice(1)) ?? routes[0]
function App() {
  const [route, setRoute] = useState(active)
  const [zh, setZh] = useState(() => localStorage.getItem('orbit-language') === 'zh')
  useEffect(() => {
    const update = () => {
      setRoute(active())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [])
  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-CN' : 'en'
    document.title = route[zh ? 2 : 1] + ' · Orbit by DaisySpace'
    localStorage.setItem('orbit-language', zh ? 'zh' : 'en')
  }, [route, zh])
  const View = route[3]
  return (
    <Language.Provider value={zh}>
      <header>
        <div className="header">
          <a className="brand" href="#passes">
            <img src={import.meta.env.BASE_URL + 'logo.png'} width="48" height="48" alt="DaisySpace" />
            Orbit <span>by DaisySpace</span>
          </a>
          <nav>
            {routes.map((r) => (
              <a key={r[0]} href={'#' + r[0]} aria-current={r === route ? 'page' : undefined}>
                {r[zh ? 2 : 1]}
              </a>
            ))}
          </nav>
          <div className="links">
            <a href={repo + (zh ? '/blob/main/README.zh-CN.md' : '#readme')} target="_blank" rel="noreferrer">
              {zh ? '文档' : 'Docs'}
            </a>
            <a href={repo} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <button onClick={() => setZh(!zh)} aria-label={zh ? 'English' : '切换至中文'}>
              {zh ? 'EN' : '中文'}
            </button>
          </div>
        </div>
      </header>
      <main>
        <View />
      </main>
      <footer>
        <span>
          @daisyspace/orbit · v{version} {zh ? '候选构建' : 'candidate'}
        </span>
        <a href={repo + '/blob/main/ACCURACY.md'}>{zh ? '计算精度与适用范围' : 'Accuracy & limitations'} ↗</a>
        <a href={repo + '/tree/main/demo'}>{zh ? '示例源码' : 'Demo source'} ↗</a>
        <a href={import.meta.env.BASE_URL + 'licenses.txt'}>{zh ? '许可声明' : 'Licenses'}</a>
      </footer>
    </Language.Provider>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
