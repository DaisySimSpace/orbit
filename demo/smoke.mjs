import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import orbit from '@daisyspace/orbit'
import samples from './src/samples.json' with { type: 'json' }

const sdk = '@daisyspace/orbit'
const version = JSON.parse(readFileSync('package.json', 'utf8')).dependencies[sdk]
const locked = JSON.parse(readFileSync('package-lock.json', 'utf8')).packages['node_modules/' + sdk]
assert.match(version, /^\d+\.\d+\.\d+$/)
assert.equal(locked.resolved, `https://registry.npmjs.org/${sdk}/-/orbit-${version}.tgz`)
assert.equal(JSON.parse(readFileSync('node_modules/' + sdk + '/package.json', 'utf8')).version, version)

const server = process.env.ORBIT_URL ? null : await preview({ preview: { host: '127.0.0.1', port: 4187 } })
const url = process.env.ORBIT_URL ?? server.resolvedUrls.local[0]
const browser = await chromium.launch({ channel: 'chrome' })
const errors = []
const page = await browser.newPage({ viewport: { width: 1440, height: 944 } })
page.setDefaultTimeout(6000)
page.on('pageerror', (error) => errors.push(error.message))
page.on('response', (response) => {
  if (!response.ok() && response.status() !== 304) errors.push(response.url())
})
const button = (name) => page.getByRole('button', { name, exact: true })
const check = async (text) => page.getByText(text, { exact: true }).first().waitFor()
const visit = (name) => page.getByRole('navigation').getByText(name, { exact: true }).click()
const shot = async (name) => {
  if (process.env.SCREEN_DIR)
    await page.screenshot({ path: process.env.SCREEN_DIR + '/' + name + '.png', fullPage: true })
}
async function code(method) {
  await button('Code').click()
  const snippet = page.locator('dialog pre')
  assert.ok((await snippet.innerText()).includes('orbit.' + method + '('))
  await button('JavaScript').click()
  assert.ok((await snippet.innerText()).startsWith("import orbit from '@daisyspace/orbit'"))
  await page.keyboard.press('Escape')
}
try {
  await page.goto(url, { waitUntil: 'networkidle' })
  await check('6m 38s')
  await check('74.5°')
  await check('430.8 km')
  await shot('orbit')
  await code('findTransits')
  await button('Replay pass').click()
  await button('Pause · 30×').click()
  await button('PEAK').click()
  await check('15:24:54 UTC')
  for (const n of [0, 30, 60, 10]) {
    await button(n + '°').click()
    const start = Date.parse('2026-04-21T00:00:00Z')
    const passes = orbit.findTransits(samples.iss, [39.9042, 116.4074, 0.05], start, start + 86400000, n)
    assert.ok((await page.locator('.list').innerText()).includes(passes.length + ' passes'))
    await page.locator('.list').click()
    assert.equal(await page.locator('.passList button').count(), passes.length)
    await page.locator('.passList button').last().click()
    await check(new Date(passes.at(-1).apexTime).toISOString().slice(11, 19) + ' UTC')
  }
  await visit('Observer')
  await page.locator('select').selectOption('2')
  await code('observeAt')
  await shot('observer')
  await visit('Visibility')
  await check('8 windows')
  await code('visibilityWindows')
  await button('Inter-satellite').click()
  await check('15 windows')
  await code('satelliteVisibilityWindows')
  await visit('Ephemeris')
  await button('5 s').click()
  await check('120 samples')
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('a[download]').click()])
  assert.equal(readFileSync(await file.path(), 'utf8').split('\r\n').length, 121)
  await code('ephemeris')
  await visit('Orbit data')
  for (const key of Object.keys(samples.samples)) {
    await button(key).click()
    await check('25544')
    await check('2026-04-20T18:43:46.346Z')
  }
  await code('parseOrbitMetadata')
  await page.locator('textarea').fill('bad data')
  await page.getByRole('alert').waitFor()
  await button('TLE').click()
  await page.setViewportSize({ width: 390, height: 844 })
  await visit('Passes')
  await shot('mobile')
  await page.getByRole('link', { name: '切换至中文' }).click()
  await check('仰角')
  await shot('zh-mobile')
  for (const width of [320, 390, 768, 1024, 1366]) {
    await page.setViewportSize({ width, height: 830 })
    for (const name of ['卫星观测', '可见窗口', '星历采样', '轨道数据', '过境预测']) {
      await visit(name)
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, name + ' overflow')
    }
  }
  const plain = await browser.newPage({ javaScriptEnabled: false })
  const titles = new Set()
  const base = 'https://daisysimspace.github.io/orbit/'
  const sitemap = await (await plain.request.get(url + 'sitemap.xml')).text()
  const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
  assert.equal(new Set(urls).size, 10)
  for (const canonical of urls) {
    assert.ok(canonical.startsWith(base))
    const response = await plain.goto(canonical.replace(base, url))
    assert.ok(response.ok())
    assert.equal(await plain.locator('link[rel=canonical]').getAttribute('href'), canonical)
    assert.equal(await plain.locator('link[hreflang]').count(), 3)
    assert.equal(await plain.locator('header a[href="https://plotbear.com/"]').count(), 1)
    assert.equal(await plain.locator('nav a').count(), 5)
    assert.equal(await plain.locator('h1').count(), 1)
    assert.ok((await plain.locator('article code').textContent()).includes('@daisyspace/orbit'))
    assert.equal(
      JSON.parse(await plain.locator('script[type="application/ld+json"]').textContent()).url,
      canonical,
    )
    titles.add(await plain.title())
  }
  assert.equal(titles.size, 10)
  await page.goto(url + '#data')
  await page.waitForURL(url + 'orbit-data/')
  assert.deepEqual(errors, [])
  console.log('Verified five scenes, code, CSV, passes, input formats and bilingual layouts at', url)
} finally {
  await browser.close()
  await server?.close()
}
