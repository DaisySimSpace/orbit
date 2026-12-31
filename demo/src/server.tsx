import { renderToString } from 'react-dom/server'
import { App } from './App'
import { pages, href, site } from './pages'

export function renderPages() {
  return pages.flatMap((page) =>
    [false, true].map((zh) => {
      const lang = zh ? 'zh-CN' : 'en'
      const i = zh ? 1 : 0
      const title = page.title[i] + ' | Orbit by DaisySpace'
      const description = page.description[i]
      const url = site + href(page, zh)
      const head = renderToString(
        <>
          <title>{title}</title>
          <meta name="description" content={description} />
          <link rel="canonical" href={url} />
          {['en', 'zh-CN', 'x-default'].map((locale) => (
            <link
              key={locale}
              rel="alternate"
              hrefLang={locale}
              href={site + href(page, locale === 'zh-CN')}
            />
          ))}
          <meta property="og:type" content="website" />
          <meta property="og:site_name" content="Orbit by DaisySpace" />
          <meta property="og:locale" content={zh ? 'zh_CN' : 'en_US'} />
          <meta property="og:title" content={title} />
          <meta property="og:description" content={description} />
          <meta property="og:url" content={url} />
          <meta property="og:image" content={site + import.meta.env.BASE_URL + 'logo-light.png'} />
          <meta name="twitter:card" content="summary" />
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'WebApplication',
                name: title,
                url,
                description,
                inLanguage: lang,
                applicationCategory: 'EducationalApplication',
                operatingSystem: 'Web',
                isPartOf: {
                  '@type': 'WebSite',
                  name: 'Orbit by DaisySpace',
                  url: site + href(pages[0], false),
                },
              }),
            }}
          />
        </>,
      )
      return {
        lang,
        url,
        folder: (zh ? 'zh/' : '') + page.path,
        head,
        body: renderToString(<App page={page} zh={zh} />),
      }
    }),
  )
}
