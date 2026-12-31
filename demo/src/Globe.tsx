import { memo, useEffect, useMemo, useRef, useState } from 'react'
import orbit, { type ObserveResult, type Transit } from '@daisyspace/orbit'
import { beijing, useText } from './common'
import { iss } from './samples.json'

// Orthographic display only. All geodetic positions and pass boundaries come from Orbit.
const rad = Math.PI / 180
const tilt = 13 * rad
const c = Math.cos(tilt),
  s = Math.sin(tilt)
const home = 99
const radius = 255
function project(lat: number, lon: number, height: number, center: number) {
  const a = lat * rad,
    b = (lon - center) * rad
  const r = radius * (1 + height / 6371)
  const x = r * Math.cos(a) * Math.sin(b)
  const y = r * (s * Math.cos(a) * Math.cos(b) - c * Math.sin(a))
  const front = s * Math.sin(a) + c * Math.cos(a) * Math.cos(b) >= 0
  return { x, y, shown: front || Math.hypot(x, y) > radius + 0.001 }
}
function path(points: ReturnType<typeof project>[]) {
  return points
    .map((p, i) =>
      p.shown ? (points[i - 1]?.shown ? 'L' : 'M') + p.x.toFixed(2) + ' ' + p.y.toFixed(2) : '',
    )
    .join('')
}
async function texture() {
  const image = new Image()
  image.src = import.meta.env.BASE_URL + 'earth.webp'
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 2048
  const ctx = canvas.getContext('2d')!
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, 2048, 2048)
  return ctx.getImageData(0, 0, 2048, 2048).data
}
let pixels: ReturnType<typeof texture> | undefined
// Cache inverse Mercator coordinates and lighting across longitude changes.
function raster(size: number) {
  const count = size * size
  const u = new Int32Array(count),
    v = new Int32Array(count)
  const light = new Float32Array(count),
    haze = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    const x = (((i % size) + 0.5) * 2) / size - 1,
      y = 1 - ((Math.floor(i / size) + 0.5) * 2) / size
    const r = Math.hypot(x, y)
    if (r > 1) continue
    const z = Math.sqrt(1 - r * r)
    u[i] = Math.floor(1024 * (1 + Math.atan2(x, z * c - y * s) / Math.PI))
    const lat = Math.max(-0.996, Math.min(0.996, y * c + z * s))
    v[i] = 2048 * Math.floor(1024 * (1 - Math.atanh(lat) / Math.PI))
    light[i] = Math.max(0.16, Math.min(1.22, 0.75 + 0.52 * y - 0.47 * x))
    haze[i] = Math.max(0, r - 0.7) ** 3 * 2800 * light[i] + 110 * Math.exp((r - 1) * 106)
  }
  const frame = new ImageData(size, size)
  return (tex: Uint8ClampedArray, center: number) => {
    const offset = Math.round((center / 360) * 2048)
    for (let i = 0; i < count; i++) {
      const l = light[i]
      if (!l) continue
      const j = 4 * (v[i] + ((u[i] + offset) & 2047)),
        h = haze[i]
      const land = Math.max(0, Math.min(1, (tex[j + 1] - tex[j + 2] + 45) / 55))
      frame.data[4 * i] = (tex[j] * 0.43 + 16 * land) * l + 0.26 * h
      frame.data[4 * i + 1] = (tex[j + 1] * 0.61 + 8 + 19 * land) * l + 0.87 * h
      frame.data[4 * i + 2] = (tex[j + 2] * 0.79 + 11 + 12 * land) * l + 1.38 * h
      frame.data[4 * i + 3] = 255
    }
    return frame
  }
}
const Earth = memo(function Earth({ center, dragging }: { center: number; dragging: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const size = dragging ? 320 : 900
  const render = useMemo(() => (import.meta.env.SSR ? null : raster(size)), [size])
  useEffect(() => {
    if (!render) return
    let active = true
    pixels ??= texture()
    pixels.then((tex) => {
      if (active) ref.current?.getContext('2d')?.putImageData(render(tex, center), 0, 0)
    })
    return () => {
      active = false
    }
  }, [center, render])
  return <canvas ref={ref} width={size} height={size} />
})
const Tracks = memo(function Tracks({ pass, center }: { pass: Transit; center: number }) {
  const series = useMemo(() => {
    const peak = pass.apexTime!
    return orbit.ephemeris(iss, beijing, peak - 1_600_000, peak + 1_600_000, 8000)
  }, [pass])
  const plot = (o: ObserveResult) => project(o.latitude, o.longitude, o.altitude, center)
  const arc = [
    orbit.observeAt(iss, beijing, pass.start)!,
    ...series.filter((o) => o.timestamp > pass.start && o.timestamp < pass.end),
    orbit.observeAt(iss, beijing, pass.end)!,
  ].map(plot)
  const grid = []
  for (let i = -75; i <= 75; i += 15)
    grid.push(path(Array.from({ length: 181 }, (_, k) => project(i, center + 2 * k - 180, 0, center))))
  for (let i = 0; i < 360; i += 15)
    grid.push(path(Array.from({ length: 91 }, (_, k) => project(2 * k - 90, i, 0, center))))
  return (
    <g fill="none">
      <path d={grid.join('')} stroke="#a4d9ff" strokeOpacity=".16" strokeWidth=".6" />
      <path
        d={path(series.map((o) => project(o.latitude, o.longitude, 0, center)))}
        stroke="#b6ecff"
        strokeOpacity=".65"
        strokeDasharray="2 4"
      />
      <path d={path(series.map(plot))} stroke="#8de5ff" strokeWidth="1.5" />
      <path d={path(arc)} stroke="#71f6bd" strokeWidth="3" />
      {[arc[0], arc.at(-1)!].map(
        (p, i) =>
          p.shown && (
            <circle key={i} cx={p.x} cy={p.y} r="3" fill="#0a1926" stroke="#71f6bd" strokeWidth="1.5" />
          ),
      )}
    </g>
  )
})
export function Globe({ pass, obs }: { pass: Transit; obs: ObserveResult }) {
  const t = useText()
  const [center, setCenter] = useState(home)
  const [drag, setDrag] = useState<number>()
  const station = project(...beijing, center)
  const sat = project(obs.latitude, obs.longitude, obs.altitude, center)
  const dx = station.x > 145 ? -1 : 1
  const side = sat.x < -145 ? 1 : -1
  const dy = sat.y < -200 ? 1 : -1
  return (
    <div
      className="planet"
      aria-label={t('Rotate Earth with arrow keys. Home resets the view.', '用方向键旋转地球，Home 复位。')}
      role="group"
      tabIndex={0}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDrag(e.clientX)
      }}
      onPointerMove={(e) => {
        if (drag !== undefined) {
          setCenter(center + ((drag - e.clientX) * 150) / e.currentTarget.clientWidth)
          setDrag(e.clientX)
        }
      }}
      onLostPointerCapture={() => setDrag(undefined)}
      onDoubleClick={() => setCenter(home)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') setCenter(center + 10)
        if (e.key === 'ArrowLeft') setCenter(center - 10)
        if (e.key === 'Home') setCenter(home)
      }}
    >
      <Earth center={center} dragging={drag !== undefined} />
      <svg viewBox="-316 -316 632 632" aria-hidden="true">
        <Tracks pass={pass} center={center} />
        {station.shown && sat.shown && obs.elevation! >= 0 && (
          <line x1={station.x} y1={station.y} x2={sat.x} y2={sat.y} stroke="#ffc074" strokeWidth="1.8" />
        )}
        {station.shown && (
          <g transform={'translate(' + station.x + ' ' + station.y + ')'}>
            <path d={'M0 0 l' + dx * 34 + ' 37 h' + dx * 20} fill="none" stroke="#ffc074" />
            <circle r="5" fill="#ffc074" stroke="#101b25" />
            <rect x={dx * 103 - 49} y="21" width="98" height="32" fill="#101b25" stroke="#836646" rx="5" />
            <text x={dx * 103} y="42" fill="#ffc074" textAnchor="middle" fontWeight="650">
              {t('Beijing', '北京')}　01
            </text>
          </g>
        )}
        {sat.shown && (
          <g transform={'translate(' + sat.x + ' ' + sat.y + ')'}>
            <path d={'M0 0 l' + side * 36 + ' ' + dy * 60 + ' h' + side * 88} fill="none" stroke="#9dedfc" />
            <text className="mono" x={side * 77} y={dy * 77 + 4} fill="white" textAnchor="middle">
              ISS / 25544
            </text>
            <circle r="10" stroke="#74efbc" fill="#74efbc33" />
            <circle r="5.5" fill="#74efbc" stroke="#091822" strokeWidth="2" />
          </g>
        )}
      </svg>
      {center !== home && (
        <button onPointerDown={(e) => e.stopPropagation()} onClick={() => setCenter(home)}>
          ↺ {t('Reset view', '视角复位')}
        </button>
      )}
    </div>
  )
}
