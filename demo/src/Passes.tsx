import { useEffect, useMemo, useState } from 'react'
import orbit, { type Transit } from '@daisyspace/orbit'
import { Globe } from './Globe'
import { iss } from './samples.json'
import {
  beijing,
  clock,
  Code,
  Credit,
  DateLabel,
  duration,
  end,
  Metrics,
  Modal,
  rangeCode,
  start,
  useText,
} from './common'

const peak = (p: Transit) => p.apexTime!
const span = 360_000
function Chart({
  pass,
  mask,
  time,
  seek,
}: {
  pass: Transit
  mask: number
  time: number
  seek: (time: number) => void
}) {
  const t = useText()
  const from = peak(pass) - span,
    to = peak(pass) + span
  const x = (at: number) => ((at - from) / (to - from)) * 100
  const y = (el: number) => 100 - (el + 12) * 0.92
  const curve = useMemo(
    () =>
      orbit
        .ephemeris(iss, beijing, from, to + 1, 2000)
        .map((o) => x(o.timestamp) * 10 + ',' + y(o.elevation!))
        .join(' '),
    [from, to],
  )
  return (
    <section className="chart">
      <div className="row">
        <h2>
          {t('Elevation', '仰角')}
          <small> /　{t(mask + '° threshold', '阈值 ' + mask + '°')}</small>
        </h2>
        <span className="mono muted">
          {t('SIMULATION', '模拟回放')}　 <DateLabel />
        </span>
      </div>
      <div className="graph">
        <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id="window">
              <rect x={x(pass.start) * 10} width={x(pass.end) * 10 - x(pass.start) * 10} height="100" />
            </clipPath>
          </defs>
          <rect width="1000" height="100" fill="#75edbd09" clipPath="url(#window)" />
          {[0, 30, 60].map((el) => (
            <line key={el} x2="1000" y1={y(el)} y2={y(el)} stroke="#283948" />
          ))}
          <line x2="1000" y1={y(mask)} y2={y(mask)} stroke="#cc935f" strokeDasharray="4 5" />
          <polygon points={'0,100 ' + curve + ' 1000,100'} fill="#72f3bd17" />
          <polyline points={curve} stroke="#7096a5" />
          <polyline points={curve} stroke="#75efbf" strokeWidth="2.5" clipPath="url(#window)" />
          <line
            x1={x(time) * 10}
            x2={x(time) * 10}
            y1={time === peak(pass) ? y(pass.maxElevation) : 0}
            y2="100"
            stroke="#b1efff"
          />
        </svg>
        {[0, 30, 60].map((el) => (
          <span className="axis" key={el} style={{ top: y(el) + '%' }}>
            {el}°
          </span>
        ))}
        <input
          type="range"
          aria-label={t('Simulation time', '模拟时间')}
          min={from}
          max={to}
          step={1}
          value={time}
          aria-valuetext={clock(time) + ' UTC'}
          onChange={(e) => seek(+e.target.value)}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
              e.preventDefault()
              seek(Math.min(to, Math.max(from, time + (e.key === 'ArrowLeft' ? -1000 : 1000))))
            }
          }}
        />
        {[pass.start, peak(pass), pass.end].map((at, i) => (
          <button
            key={at}
            className={'mark mark' + i + (pass.duration < 180000 ? ' tight' : '')}
            style={{ left: x(at) + '%', top: y(i === 1 ? pass.maxElevation : mask) + '%' }}
            onClick={() => seek(at)}
          >
            {i === 0 ? t('RISE', '升起') : i === 1 ? t('PEAK', '峰值') : t('SET', '降落')}
          </button>
        ))}
        <div className="stamps">
          {[from, pass.start, peak(pass), pass.end, to].map((at, i) => (
            <span
              key={at}
              className={'tick tick' + i + (pass.duration < 180000 ? ' tight' : '')}
              style={{ left: x(at) + '%' }}
            >
              {clock(at)}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

const search = (mask: number) => orbit.findTransits(iss, beijing, start, end, mask)
export function Passes() {
  const t = useText()
  const [mask, setMask] = useState(10)
  const [passes, setPasses] = useState(() => search(10))
  const [pass, setPass] = useState(passes[0])
  const [list, setList] = useState(false)
  const [time, setTime] = useState(peak(pass))
  const [playing, setPlaying] = useState(false)
  function seek(at: number) {
    setPlaying(false)
    setTime(at)
  }
  function select(p: Transit) {
    setList(false)
    setPass(p)
    seek(peak(p))
  }
  function threshold(next: number) {
    const results = search(next)
    setMask(next)
    setPasses(results)
    select(
      results.reduce((a, b) => (Math.abs(peak(a) - peak(pass)) < Math.abs(peak(b) - peak(pass)) ? a : b)),
    )
  }
  useEffect(() => {
    if (!playing) return
    const origin = performance.now()
    const initial = time
    let id: number
    const frame = (now: number) => {
      const at = Math.round(initial + (now - origin) * 30)
      setTime(Math.min(at, pass.end))
      if (at >= pass.end) setPlaying(false)
      else id = requestAnimationFrame(frame)
    }
    id = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(id)
  }, [playing, pass])
  const obs = orbit.observeAt(iss, beijing, time)!
  const resume = time !== peak(pass) && time >= pass.start && time < pass.end
  return (
    <>
      <div className="hero">
        <section className="heroText">
          <div className="eyebrow">01　 /　 {t('PASS PREDICTION', '过境预测')}</div>
          <h1>
            {t('ISS over ', '国际空间站')}
            <br />
            {t('Beijing', '飞越北京')}
          </h1>
          <DateLabel />
          <div className="duration">
            {t('Time above ' + mask + '°', '仰角超过 ' + mask + '° 的时长')}
            <strong>{duration(pass.duration)}</strong>
          </div>
          <div className="actions">
            <button
              className="btn primary"
              onClick={() => {
                if (!playing && !resume) setTime(pass.start)
                setPlaying(!playing)
              }}
            >
              <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
              {playing
                ? t('Pause · 30×', '暂停 · 30×')
                : resume
                  ? t('Resume', '继续')
                  : t('Replay pass', '回放过境')}
            </button>
            <Code
              station={beijing}
              onOpen={() => setPlaying(false)}
              call={
                rangeCode() + 'const result = orbit.findTransits(source, station, start, end, ' + mask + ')'
              }
            />
          </div>
          <Credit />
        </section>
        <Globe pass={pass} obs={obs} />
        <aside className="panel station">
          <div className="row">
            <h2>{t('Station view', '地面站观测')}</h2>
            <b className="badge">● {t('SIM', '模拟')}</b>
          </div>
          <div className="readout">{clock(time)} UTC</div>
          <Metrics
            rows={[
              [t('Elevation', '仰角'), obs.elevation!.toFixed(1) + '°'],
              [t('Azimuth', '方位角'), obs.azimuth!.toFixed(1) + '°'],
              [t('Slant range', '斜距'), obs.rangeSat!.toFixed(1) + ' km'],
              [t('Altitude', '卫星高度'), obs.altitude.toFixed(1) + ' km'],
            ]}
          />
          <h3>{t('Minimum elevation', '最低仰角')}</h3>
          <div className="choices">
            {[0, 10, 30, 60].map((m) => (
              <button key={m} aria-pressed={mask === m} onClick={() => threshold(m)}>
                {m}°
              </button>
            ))}
          </div>
          <button
            className="row list"
            onClick={() => {
              setPlaying(false)
              setList(true)
            }}
          >
            {t(passes.length + ' passes in 24 h', '24 小时内 ' + passes.length + ' 次过境')}
            <span>→</span>
          </button>
        </aside>
      </div>
      <Chart pass={pass} mask={mask} time={time} seek={seek} />
      {list && (
        <Modal
          title={t('Beijing passes', '北京站过境列表') + ' · ' + mask + '°'}
          close={() => setList(false)}
        >
          <p>
            <DateLabel />
          </p>
          <div className="passList">
            <div>
              <span>AOS</span>
              <span>LOS</span>
              <span>{t('Peak', '峰值')}</span>
              <span>{t('Duration', '时长')}</span>
            </div>
            {passes.map((p) => (
              <button key={p.start} aria-pressed={p === pass} onClick={() => select(p)}>
                <span>{clock(p.start)}</span>
                <span>{clock(p.end)}</span>
                <span>{p.maxElevation.toFixed(1)}°</span>
                <span>{duration(p.duration)}</span>
              </button>
            ))}
          </div>
        </Modal>
      )}
    </>
  )
}
