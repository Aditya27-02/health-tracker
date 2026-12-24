import { useEffect, useRef, useState } from 'react'

type P = [number, number]
const CURVES: [P, P, P, P][] = [
  [[66, 512], [150, 540], [330, 528], [322, 470]],
  [[322, 470], [314, 420], [110, 448], [100, 392]],
  [[100, 392], [92, 344], [268, 366], [270, 316]],
  [[270, 316], [272, 276], [168, 290], [186, 236]],
]
const ROUTE = 'M66 512' + CURVES.map(([, a, b, c]) => `C${a} ${b} ${c}`).join('')

function at(p: number): P {
  const x = Math.min(3.99999, Math.max(0, p * 4))
  const q = CURVES[Math.floor(x)]
  const t = x - Math.floor(x)
  const u = 1 - t
  const f = (k: 0 | 1) => u ** 3 * q[0][k] + 3 * u * u * t * q[1][k] + 3 * u * t * t * q[2][k] + t ** 3 * q[3][k]
  return [f(0), f(1)]
}

function walked(p: number): string {
  return 'M' + Array.from({ length: 81 }, (_, i) => at((p * i) / 80).map((n) => n.toFixed(1)).join(' ')).join('L')
}

function useGlide(to: number): number {
  const [shown, setShown] = useState(to)
  const now = useRef(to)
  useEffect(() => {
    const from = now.current
    if (from === to) return
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    let frame = requestAnimationFrame(function step(t) {
      const k = still ? 1 : Math.max(0, Math.min(1, (t - start) / 700))
      now.current = k === 1 ? to : from + (to - from) * (1 - (1 - k) ** 3)
      setShown(now.current)
      if (k < 1) frame = requestAnimationFrame(step)
    })
    return () => cancelAnimationFrame(frame)
  }, [to])
  return shown
}

function Pine({ x, y, h, near }: { x: number; y: number; h: number; near?: boolean }) {
  const w = h * 0.42
  const half = (s: 1 | -1) =>
    `M${x} ${y - h}L${x + s * w * 0.6} ${y - h * 0.55}H${x + s * w * 0.35}L${x + s * w} ${y - h * 0.12}H${x}z`
  return (
    <g>
      <path fill={near ? '#134e36' : '#1f6b46'} d={half(1)} />
      <path fill={near ? '#1d6a48' : '#2f8a58'} d={half(-1)} />
      <path fill="#6b4a32" d={`M${x - h * 0.05} ${y - h * 0.12}h${h * 0.1}v${h * 0.12}h${-h * 0.1}z`} />
    </g>
  )
}

const FAR: P[] = [[36, 352], [56, 366], [352, 356], [334, 340], [372, 372], [212, 398], [232, 408], [190, 410], [22, 420], [-40, 380], [-90, 400], [-150, 372], [440, 366], [500, 392], [560, 370]]
const NEAR: [number, number, number][] = [[372, 470, 74], [196, 500, 46], [222, 508, 54], [-50, 520, 90], [-130, 500, 70], [450, 520, 92], [540, 500, 74]]

/** The day's climb from camp to hut. `progress` is 0 to 1; `camping` draws a rest day. */
export function Trail({ progress, camping, label }: { progress: number; camping: boolean; label: string }) {
  const p = useGlide(camping ? 0 : progress)
  const [x, y] = camping ? [98, 524] : at(p)
  return (
    <svg className="trail" viewBox="0 122 390 452" role="img" aria-label={label}>
      <circle cx="322" cy="156" r="30" fill="#fff6cf" />
      <path fill="#fff" d="M20 186c4-14 22-16 28-6 8-12 28-8 28 6zM-150 170c4-14 22-16 28-6 8-12 28-8 28 6zM470 190c4-14 22-16 28-6 8-12 28-8 28 6z" />
      <path fill="#7fb7d6" d="M-600 250L-420 190-300 246-210 196-110 250-40 210 0 262 54 204 92 238 140 186 196 260 262 196 304 238 348 200 390 246 470 200 560 250 660 190 760 240 990 200V420H-600z" />
      <path fill="#3f6f9f" d="M40 340L188 128 236 186 262 172 390 340z" />
      <path fill="#5f92bf" d="M40 340L188 128 176 196 206 240 160 290 172 340z" />
      <path fill="#fff" d="M188 128L236 186 262 172 290 206 262 200 246 218 226 198 206 222 192 190 172 206 166 182 142 191z" />
      <path fill="#d5e9f6" d="M188 128L236 186 262 172 290 206 262 200 246 218 226 198 206 222 198 176z" />
      <path fill="#4fae62" d="M-600 330C-400 280-200 350 0 330 60 286 120 300 176 250 200 232 236 246 262 280 300 318 340 300 390 316 560 350 760 280 990 320V1200H-600z" />
      <path fill="#3f9a56" d="M196 243C230 240 246 262 262 280 300 318 340 300 390 316 560 350 760 280 990 320V500C700 470 480 520 390 480 320 452 300 380 240 340 206 316 190 280 196 243z" />
      <path fill="#2f86c4" d="M-90 462C-60 430 92 440 96 456 100 474 50 484-20 482-60 482-100 476-90 462z" />
      <path fill="#7cc1ea" d="M8 454h42v3H8zM30 466h40v3H30zM-50 460h36v3h-36z" />
      {FAR.map(([a, b]) => (
        <Pine key={a} x={a} y={b} h={38} />
      ))}
      <path fill="#2f8a50" d="M-600 560C-300 520-100 570 0 556 80 520 150 560 230 540 300 524 350 540 390 520 560 560 760 520 990 550V1200H-600z" />
      <path className="path-edge" d={ROUTE} />
      <path className="path" d={ROUTE} />
      {p > 0 && <path className="path walked" d={walked(p)} />}
      <g>
        <path fill="#7a3b2a" d="M190 214h34v24h-34z" />
        <path fill="#5c2a1e" d="M210 214h14v24h-14z" />
        <path fill="#d8412f" d="M184 216l22-20 24 20z" />
        <path fill={p >= 1 ? '#ffd84a' : '#ffe9a8'} d="M196 222h8v8h-8z" />
      </g>
      <g>
        <path fill="#ffb52e" d="M18 516L44 474 74 516z" />
        <path fill="#d98a12" d="M44 474L74 516H52z" />
        <path fill="#5a3a12" d="M38 516l6-22 8 22z" />
      </g>
      {CURVES.slice(0, 3).map(([, , , c], i) => (
        <g key={c[0]} transform={`translate(${c})`}>
          <ellipse rx="9" ry="4" fill="#fff" />
          <path stroke="#3a2a22" strokeWidth="3" strokeLinecap="round" d="M0 0V-34" />
          <path d="M1-34L24-26 1-18z" fill={p >= (i + 1) / 4 - 0.001 ? '#ff4a33' : '#fff'} />
        </g>
      ))}
      {NEAR.map(([a, b, h]) => (
        <Pine key={a} x={a} y={b} h={h} near />
      ))}
      {camping && (
        <g>
          <path stroke="#5a3a22" strokeWidth="5" strokeLinecap="round" d="M122 530l24-8M122 522l24 8" />
          <path fill="#ff7a2e" d="M134 494c12 12 12 28 0 32-12-4-12-20 0-32z" />
          <path fill="#ffd84a" d="M134 508c6 7 6 15 0 18-6-3-6-11 0-18z" />
        </g>
      )}
      <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
        <ellipse cy="1" rx="15" ry="5" fill="#123a2b" opacity=".35" />
        <path fill="none" stroke="#1d2433" strokeWidth="6" strokeLinecap="round" d="M-3-16L-6-2M3-16L7-2" />
        <path fill="#1f4fd0" d="M-20-38q0-6 6-6h8v26h-8q-6 0-6-6z" />
        <path fill="#ff4a33" d="M-9-40q0-6 6-6h7q6 0 6 6v20q0 5-5 5h-9q-5 0-5-5z" />
        <path fill="none" stroke="#d63420" strokeWidth="5" strokeLinecap="round" d={p >= 1 ? 'M4-40L15-56' : 'M3-38L13-27'} />
        {p < 1 && <path stroke="#5a3a22" strokeWidth="2.5" strokeLinecap="round" d="M14-34L17 0" />}
        <circle cx="1" cy="-54" r="9.5" fill="#d99a6c" />
        <path fill="#ffd84a" d="M-9-56q1-10 10-10t10 9l6 2q0 2-3 2H-9z" />
      </g>
    </svg>
  )
}
