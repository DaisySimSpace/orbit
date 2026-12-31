import { version } from '@daisyspace/orbit/package.json'
import { Language, repo, rangeCode, beijing } from './common'
import { Passes } from './Passes'
import { Observer, Visibility, Ephemeris, Explorer } from './Tools'
import { href, pages, type Page } from './pages'
import { iss, samples } from './samples.json'

const views = {
  passes: Passes,
  observer: Observer,
  visibility: Visibility,
  ephemeris: Ephemeris,
  data: Explorer,
}
export function App({ page, zh }: { page: Page; zh: boolean }) {
  const i = zh ? 1 : 0
  const View = views[page.key]
  const code = [
    "import orbit from '@daisyspace/orbit'",
    'const source = ' + JSON.stringify(page.key === 'data' ? samples.TLE : iss),
    ...(page.key === 'data' ? [] : ['const station = [' + beijing.join(', ') + ']']),
    (page.call.includes('start, end') ? rangeCode() : '') + 'const result = ' + page.call,
    'console.log(result)',
  ].join('\n')
  return (
    <Language.Provider value={zh}>
      <header>
        <div className="header">
          <a className="brand" href={href(pages[0], zh)}>
            <img src={import.meta.env.BASE_URL + 'logo.png'} width="48" height="48" alt="DaisySpace" />
            Orbit <span>by DaisySpace</span>
          </a>
          <nav>
            {pages.map((r) => (
              <a key={r.key} href={href(r, zh)} aria-current={r === page ? 'page' : undefined}>
                {r.name[i]}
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
            <a
              href="https://plotbear.com/"
              title={zh ? 'PlotBear 绘图熊 · 在线图表编辑器' : 'PlotBear online diagram editor'}
            >
              PlotBear <span aria-hidden="true">↗</span>
            </a>
            <a
              className="locale"
              href={href(page, !zh)}
              hrefLang={zh ? 'en' : 'zh-CN'}
              aria-label={zh ? 'English' : '切换至中文'}
            >
              {zh ? 'EN' : '中文'}
            </a>
          </div>
        </div>
      </header>
      <main>
        <View />
        <article className="explanation">
          <div>
            <h2>{page.question[i]}</h2>
            <p>{page.answer[i]}</p>
            <a href={repo + (zh ? '/blob/main/README.zh-CN.md#全部导出-api' : '#all-exported-apis')}>
              {zh ? '查看全部 API' : 'Explore the API'} ↗
            </a>
          </div>
          <div>
            <h2>{zh ? 'JavaScript 示例' : 'JavaScript example'}</h2>
            <pre>
              <code>{code}</code>
            </pre>
          </div>
        </article>
      </main>
      <footer>
        <span>@daisyspace/orbit · v{version}</span>
        <a href={repo + '/blob/main/ACCURACY.md'}>{zh ? '计算精度与适用范围' : 'Accuracy & limitations'} ↗</a>
        <a href={repo + '/tree/main/demo'}>{zh ? '示例源码' : 'Demo source'} ↗</a>
        <a href={import.meta.env.BASE_URL + 'licenses.txt'}>{zh ? '许可声明' : 'Licenses'}</a>
      </footer>
    </Language.Provider>
  )
}
