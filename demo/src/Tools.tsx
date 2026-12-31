import { useMemo, useState, type ReactNode } from 'react'
import orbit, { type ObserverLocation, type ObserveResult } from '@daisyspace/orbit'
import {
  beijing,
  clock,
  Code,
  Credit,
  DateLabel,
  duration,
  iso,
  Metrics,
  rangeCode,
  start,
  useText,
} from './common'
import { iss, geo, samples } from './samples.json'

const stations: ObserverLocation[] = [
  beijing,
  [35.6762, 139.6503, 0.04],
  [51.5074, -0.1278, 0.015],
  [-33.8688, 151.2093, 0.058],
]
function Station({ i, select }: { i: number; select: (i: number) => void }) {
  const t = useText()
  return (
    <label>
      {t('Ground station', '地面站')}
      <select value={i} onChange={(e) => select(+e.target.value)}>
        {[t('Beijing', '北京'), t('Tokyo', '东京'), t('London', '伦敦'), t('Sydney', '悉尼')].map(
          (name, index) => (
            <option key={name} value={index}>
              {name} · {stations[index].slice(0, 2).join('°, ')}°
            </option>
          ),
        )}
      </select>
    </label>
  )
}
function Layout({
  id,
  title,
  description,
  controls,
  children,
}: {
  id: string
  title: string
  description: string
  controls: ReactNode
  children: ReactNode
}) {
  return (
    <div className="tool">
      <section>
        <div className="eyebrow">{id}　 /　 @daisyspace/orbit</div>
        <h1>{title}</h1>
        <p>{description}</p>
        {id !== '05' && <DateLabel />}
        <div className="controls">{controls}</div>
        <Credit />
      </section>
      <section className="panel results">{children}</section>
    </div>
  )
}
function sky(o: ObserveResult) {
  const angle = (o.azimuth! * Math.PI) / 180
  const r = (90 - o.elevation!) * 1.4
  return [r * Math.sin(angle), -r * Math.cos(angle)]
}
export function Observer() {
  const t = useText()
  const [i, select] = useState(0)
  const station = stations[i]
  const [time, setTime] = useState(start + 55494000)
  const obs = orbit.observeAt(iss, station, time)!
  const path = useMemo(
    () =>
      orbit
        .ephemeris(iss, station, time - 360000, time + 360001, 6000)
        .filter((o) => o.elevation! >= 0)
        .map((o) => sky(o).join(','))
        .join(' '),
    [time, station],
  )
  const [x, y] = sky(obs)
  const above = obs.elevation! >= 0
  function best(n: number) {
    select(n)
    const passes = orbit.findTransits(iss, stations[n], start, start + 86400000, 0)
    if (passes.length) setTime(passes.sort((a, b) => b.maxElevation - a.maxElevation)[0].apexTime!)
  }
  return (
    <Layout
      id="02"
      title={t('Point an antenna', '天线指向')}
      description={t(
        'Choose a station to jump to its highest ISS pass. Read the sky plot from north, clockwise. The center is directly overhead.',
        '选择地面站，跳转到当天最高的一次 ISS 过境。天空图以正北为起点，顺时针读取方位角，中心为天顶。',
      )}
      controls={
        <>
          <Station i={i} select={best} />
          <label>
            {t('Observation time', '观测时间')} · UTC
            <input
              type="time"
              step="1"
              value={clock(time)}
              onChange={(e) => {
                if (e.target.value) setTime(start + e.target.valueAsNumber)
              }}
            />
          </label>
          <div className="actions">
            <button className="btn primary" onClick={() => best(i)}>
              {t('Highest pass', '最高过境')}
            </button>
            <Code
              station={station}
              call={"const result = orbit.observeAt(source, station, '" + iso(time) + "')"}
            />
          </div>
        </>
      }
    >
      <div className="row">
        <h2>ISS / 25544</h2>
        <span className="readout">{clock(time)} UTC</span>
      </div>
      <svg className="sky" viewBox="-155 -155 310 310">
        {[126, 84, 42].map((r) => (
          <circle key={r} r={r} />
        ))}
        <path d="M-126 0H126 M0 -126V126" />
        <text x="0" y="-135">
          N
        </text>
        <text x="0" y="147">
          S
        </text>
        <text x="-141" y="5">
          W
        </text>
        <text x="141" y="5">
          E
        </text>
        <text x="-18" y="-45">
          60°
        </text>
        <text x="-18" y="-87">
          30°
        </text>
        <polyline points={path} stroke="#77f3be" strokeWidth="2" />
        {above && <circle cx={x} cy={y} r={6} style={{ fill: '#ffc177' }} />}
      </svg>
      <div className="row">
        <span className="badge">
          {above ? t('Above horizon', '地平线上方') : t('Below horizon', '地平线下方')}
        </span>
        <span>{obs.sunlit ? t('Sunlit', '有日照') : t('In shadow', '地影中')}</span>
      </div>
      <input
        aria-label="UTC"
        type="range"
        min={start}
        max={start + 86399000}
        step="1000"
        value={Math.round(time / 1000) * 1000}
        onChange={(e) => setTime(+e.target.value)}
      />
      <Metrics
        rows={[
          [t('Azimuth', '方位角'), obs.azimuth!.toFixed(2) + '°'],
          [t('Elevation', '仰角'), obs.elevation!.toFixed(2) + '°'],
          [t('Slant range', '斜距'), obs.rangeSat!.toFixed(1) + ' km'],
          [t('Altitude', '卫星高度'), obs.altitude.toFixed(1) + ' km'],
        ]}
      />
    </Layout>
  )
}
export function Visibility() {
  const t = useText()
  const [link, setLink] = useState(false)
  const [i, select] = useState(0)
  const [hours, setHours] = useState(24)
  const stop = start + hours * 3600000
  const windows = useMemo(
    () =>
      link
        ? orbit.satelliteVisibilityWindows(iss, geo, start, stop, 30)
        : orbit.visibilityWindows(iss, stations[i], start, stop),
    [link, i, stop],
  )
  return (
    <Layout
      id="03"
      title={t('Line of sight', '几何可见性')}
      description={
        link
          ? t(
              'When is the path from the ISS to BeiDou-2 G1 clear of Earth? The search uses a 30 s step. Window edges are approximate.',
              'ISS 与北斗二号 G1 的连线何时不被地球遮挡？搜索步长为 30 秒，窗口边界为近似值。',
            )
          : t(
              'Find the intervals when the ISS is above the local horizon. Geometric visibility alone does not guarantee a naked-eye sighting.',
              '查询 ISS 在地平线以上的时段。几何可见时仍需考虑光照与天气等肉眼观测条件。',
            )
      }
      controls={
        <>
          <div className="choices">
            {[t('Ground', '地面站'), t('Inter-satellite', '星间')].map((v, j) => (
              <button key={v} aria-pressed={link === !!j} onClick={() => setLink(!!j)}>
                {v}
              </button>
            ))}
          </div>
          {link ? <strong>ISS ↔ BeiDou-2 G1</strong> : <Station i={i} select={select} />}
          <label>
            {t('Search from 00:00 UTC', '从 00:00 UTC 起查询')}
            <select value={hours} onChange={(e) => setHours(+e.target.value)}>
              {[6, 12, 24].map((n) => (
                <option key={n} value={n}>
                  {n} h
                </option>
              ))}
            </select>
          </label>
          <Code
            link={link}
            station={link ? undefined : stations[i]}
            call={
              rangeCode(start, stop) +
              'const result = orbit.' +
              (link
                ? 'satelliteVisibilityWindows(source, geo, start, end, 30)'
                : 'visibilityWindows(source, station, start, end)')
            }
          />
        </>
      }
    >
      <div className="row">
        <h2>
          {windows.length} {t('windows', '个窗口')}
        </h2>
        <b className="badge">{duration(windows.reduce((sum, [a, b]) => sum + b - a, 0))}</b>
      </div>
      <div className="timeline">
        {windows.map(([a, b]) => (
          <div
            title={clock(a) + ' – ' + clock(b)}
            key={a}
            style={{
              left: ((a - start) / (stop - start)) * 100 + '%',
              width: ((b - a) / (stop - start)) * 100 + '%',
            }}
          />
        ))}
      </div>
      <div className="row mono muted">
        {[0, 0.25, 0.5, 0.75, 1].map((f) => (
          <span key={f}>{clock(start + f * (stop - start)).slice(0, 5)}</span>
        ))}
      </div>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>{t('Start', '开始')} UTC</th>
              <th>{t('End', '结束')} UTC</th>
              <th>{t('Duration', '时长')}</th>
            </tr>
          </thead>
          <tbody>
            {windows.map(([a, b]) => (
              <tr key={a}>
                <td>{clock(a)}</td>
                <td>{clock(b)}</td>
                <td>{duration(b - a)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!windows.length && <p>{t('No windows. Try a longer search.', '没有可见窗口，请扩大查询时间。')}</p>}
      </div>
    </Layout>
  )
}

export function Ephemeris() {
  const t = useText()
  const [step, setStep] = useState(30)
  const [mins, setMins] = useState(10)
  const a = start + 55200000,
    b = a + mins * 60000
  const data = useMemo(() => orbit.ephemeris(iss, beijing, a, b, step * 1000), [a, b, step])
  const rows = data.map((o) => [
    iso(o.timestamp),
    o.latitude.toFixed(4),
    o.longitude.toFixed(4),
    o.altitude.toFixed(2),
    o.elevation!.toFixed(2),
  ])
  const csv = ['utc,lat_deg,lon_deg,alt_km,elevation_deg', ...rows.map((r) => r.join(','))].join('\r\n')
  return (
    <Layout
      id="04"
      title={t('Sample an orbit', '生成星历')}
      description={t(
        'Track the ISS from 15:20 UTC. Change the sampling interval to see how many positions you get. Elevation is relative to Beijing.',
        '从 15:20 UTC 开始跟踪 ISS。调整采样间隔，查看位置序列。仰角以北京站为基准。',
      )}
      controls={
        <>
          <label>
            {t('Time span', '时间跨度')}
            <select value={mins} onChange={(e) => setMins(+e.target.value)}>
              {[10, 30, 90].map((n) => (
                <option key={n} value={n}>
                  {n} min
                </option>
              ))}
            </select>
          </label>
          <div className="choices">
            {[5, 15, 30, 60].map((n) => (
              <button key={n} aria-pressed={step === n} onClick={() => setStep(n)}>
                {n} s
              </button>
            ))}
          </div>
          <div className="actions">
            <a
              className="btn primary"
              href={'data:text/csv;charset=utf-8,' + encodeURIComponent(csv)}
              download="ISS-20260421.csv"
            >
              ↓ {t('Save CSV', '导出 CSV')}
            </a>
            <Code
              station={beijing}
              call={
                rangeCode(a, b) +
                'const result = orbit.ephemeris(source, station, start, end, ' +
                step * 1000 +
                ')'
              }
            />
          </div>
        </>
      }
    >
      <div className="row">
        <h2>ISS / 25544</h2>
        <b className="badge">
          {rows.length} {t('samples', '条采样')}
        </b>
      </div>
      <div className="table">
        <table>
          <thead>
            <tr>
              {[
                'UTC',
                t('Lat °', '纬度 °'),
                t('Lon °', '经度 °'),
                t('Alt km', '高度 km'),
                t('El °', '仰角 °'),
              ].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([date, ...v]) => (
              <tr key={date}>
                <td>{date.slice(11, 19)}</td>
                {v.map((value, j) => (
                  <td key={j}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  )
}

export function Explorer() {
  const t = useText()
  const [source, setSource] = useState(samples.TLE)
  const parsed = useMemo(() => {
    try {
      const meta = orbit.parseOrbitMetadata(orbit.normalizeOrbitSource(source))
      if (!meta.epoch || !meta.meanMotion || !Number.isFinite(meta.orbitalPeriodSeconds))
        throw Error('Missing epoch or mean motion')
      return { meta }
    } catch (e) {
      return { error: String(e) }
    }
  }, [source])
  const m = parsed.meta
  return (
    <Layout
      id="05"
      title={t('Read orbit data', '解析轨道数据')}
      description={t(
        'Load a sample or paste one record. Orbit detects the format and reads the same fields from each source. Your edits stay in this browser.',
        '载入示例或粘贴一条记录，Orbit 自动识别格式并提取统一字段。输入只在浏览器内处理。',
      )}
      controls={
        <>
          <div className="choices formats">
            {Object.entries(samples).map(([key, v]) => (
              <button key={key} aria-pressed={source === v} onClick={() => setSource(v)}>
                {key}
              </button>
            ))}
          </div>
          <textarea
            aria-label={t('Orbit input', '轨道输入')}
            maxLength={24000}
            value={source}
            spellCheck={false}
            onChange={(e) => setSource(e.target.value)}
          />
          <Code
            source={source}
            call={
              'const normalized = orbit.normalizeOrbitSource(source)\nconst result = orbit.parseOrbitMetadata(normalized)'
            }
          />
        </>
      }
    >
      <h2>{t('Orbit metadata', '轨道元数据')}</h2>
      {m ? (
        <>
          <Metrics
            rows={[
              [t('Catalog ID', '目录编号'), m.noradCatalogNumber],
              [t('Orbit class', '轨道类别'), m.orbitClass],
              [t('Epoch', '历元'), m.epoch],
              [t('Period', '轨道周期'), duration(m.orbitalPeriodSeconds! * 1000)],
              [t('Inclination', '轨道倾角'), m.inclination + '°'],
              [t('Eccentricity', '偏心率'), m.eccentricity],
              [t('Mean motion', '平均运动'), m.meanMotion + ' rev/day'],
            ]}
          />
          <details>
            <summary>{t('All fields', '全部字段')} · JSON</summary>
            <pre>{JSON.stringify(m, null, 2)}</pre>
          </details>
        </>
      ) : (
        <p role="alert">
          {t('Check the orbit record or load a sample.', '请检查轨道数据或重新载入示例。')}
          <br />
          {parsed.error}
        </p>
      )}
    </Layout>
  )
}
