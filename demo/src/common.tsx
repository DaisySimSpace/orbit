import { useContext, createContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { ObserverLocation } from '@daisyspace/orbit'
import { version } from '@daisyspace/orbit/package.json'
import { iss, geo } from './samples.json'

export const repo = 'https://github.com/DaisySimSpace/orbit'
export const start = Date.parse('2026-04-21T00:00:00Z')
export const end = start + 86_400_000
export const beijing: ObserverLocation = [39.9042, 116.4074, 0.05]
export const iso = (time: number) => new Date(time).toISOString()
export const clock = (time: number) => (time === end ? '24:00:00' : iso(time).slice(11, 19))
export const duration = (ms: number) => {
  const s = Math.round(ms / 1000)
  return (s >= 3600 ? Math.floor(s / 3600) + 'h ' : '') + (Math.floor(s / 60) % 60) + 'm ' + (s % 60) + 's'
}
export const Language = createContext(false)
export const useText = () => {
  const zh = useContext(Language)
  return (en: string, cn: string) => (zh ? cn : en)
}
export function DateLabel() {
  const t = useText()
  return <span className="date">{t('21 APR 2026', '2026 年 4 月 21 日')}　 /　 UTC</span>
}
export function Credit() {
  const t = useText()
  return (
    <div className="credit">
      Powered by <a href={repo}>@daisyspace/orbit</a>
      <div>
        {t(
          'Satellite tracking for JavaScript & TypeScript',
          '面向 JavaScript 与 TypeScript 的卫星跟踪工具包',
        )}
      </div>
    </div>
  )
}
export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  const t = useText()
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section>
        <div className="row">
          <h2>{title}</h2>
          <button className="close" aria-label={t('Close', '关闭')} onClick={close}>
            ×
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}

export function Code({
  call,
  station,
  source = iss,
  link = false,
  onOpen,
}: {
  call: string
  station?: ObserverLocation
  source?: string
  link?: boolean
  onOpen?: () => void
}) {
  const t = useText()
  const [open, setOpen] = useState(false)
  const [ts, setTs] = useState(true)
  const [status, setStatus] = useState('')
  const code = [
    'import orbit' + (ts && station ? ', { type ObserverLocation }' : '') + " from '@daisyspace/orbit'",
    '',
    'const source' + (ts ? ': string' : '') + ' = ' + JSON.stringify(source),
    ...(link ? ['const geo = ' + JSON.stringify(geo)] : []),
    ...(station
      ? ['const station' + (ts ? ': ObserverLocation' : '') + ' = [' + station.join(', ') + ']']
      : []),
    call,
    'console.log(result)',
  ].join('\n')
  async function copy() {
    try {
      await navigator.clipboard.writeText(code)
      setStatus(t('Copied', '已复制'))
    } catch {
      setStatus(t('Select and copy manually', '请选中代码后手动复制'))
    }
  }
  return (
    <>
      <button
        className="btn"
        onClick={() => {
          onOpen?.()
          setOpen(true)
          setStatus('')
        }}
      >
        <span aria-hidden="true">&lt;/&gt;</span>
        {t('Code', '代码')}
      </button>
      {open && (
        <Modal title="@daisyspace/orbit" close={() => setOpen(false)}>
          <p>
            {t('Candidate build', '候选构建')} v{version} ·{' '}
            <a
              href={repo + t('#quick-start', '/blob/main/README.zh-CN.md#快速上手')}
              target="_blank"
              rel="noreferrer"
            >
              {t('Build from source', '从源码构建')} ↗
            </a>
          </p>
          <div className="choices">
            {['TypeScript', 'JavaScript'].map((v, i) => (
              <button
                key={v}
                aria-pressed={ts === (i === 0)}
                onClick={() => {
                  setTs(!i)
                  setStatus('')
                }}
              >
                {v}
              </button>
            ))}
          </div>
          <pre>
            <code>{code}</code>
          </pre>
          <button className="btn primary" onClick={copy}>
            {status || t('Copy code', '复制代码')}
          </button>
        </Modal>
      )}
    </>
  )
}
export const rangeCode = (a = start, b = end) =>
  "const start = Date.parse('" + iso(a) + "')\nconst end = Date.parse('" + iso(b) + "')\n"
export function Metrics({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl>
      {rows.map(([name, value]) => (
        <div className="row" key={name}>
          <dt>{name}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}
