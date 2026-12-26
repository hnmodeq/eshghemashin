import { useId } from 'react'
import type { RimColorId, RimStyleId } from '../data/cars'
import { RIM_COLORS } from '../data/cars'

// ---------- color helpers ----------
export function shade(hex: string, percent: number): string {
  const n = parseInt(hex.slice(1), 16)
  const t = percent < 0 ? 0 : 255
  const p = Math.abs(percent) / 100
  const r = Math.round((t - (n >> 16)) * p) + (n >> 16)
  const g = Math.round((t - ((n >> 8) & 0xff)) * p) + ((n >> 8) & 0xff)
  const b = Math.round((t - (n & 0xff)) * p) + (n & 0xff)
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}

export function rimHex(id: RimColorId): string {
  return RIM_COLORS.find((c) => c.id === id)?.hex ?? '#cdd3da'
}

// ---------- one detailed wheel: tire + brake + rim, centred at (0,0), viewBox -60..60 ----------
export default function Rim({
  style, colorHex, className,
}: {
  style: RimStyleId
  colorHex: string
  className?: string
}) {
  const uid = useId().replace(/[:]/g, '')
  const g = (n: string) => `url(#${n}-${uid})`
  const lite = shade(colorHex, 40)
  const mid = shade(colorHex, 5)
  const dark = shade(colorHex, -40)
  const lug = colorHex.toLowerCase() === '#23262c' ? '#d7dbe0' : '#20232a'

  const spoke = (angle: number, w: number, len: number, key: number, curve = 0) => (
    <path
      key={key}
      transform={`rotate(${angle})`}
      d={`M ${-w / 2} -5 L ${-w * 0.82} ${-len} Q ${curve} ${-len * 0.52} ${w / 2} -5 Z`}
      fill={g('spoke')}
      stroke={dark}
      strokeWidth={0.8}
    />
  )

  let spokes: React.ReactNode = null
  if (style === 'five') {
    spokes = Array.from({ length: 5 }, (_, i) => spoke(i * 72, 17, 34, i))
  } else if (style === 'sport') {
    spokes = Array.from({ length: 5 }, (_, i) => [
      spoke(i * 72 - 12, 7, 34, i * 2),
      spoke(i * 72 + 12, 7, 34, i * 2 + 1),
    ])
  } else if (style === 'multi') {
    spokes = Array.from({ length: 10 }, (_, i) => spoke(i * 36, 7, 34, i))
  } else if (style === 'turbine') {
    spokes = Array.from({ length: 8 }, (_, i) => spoke(i * 45, 13, 33, i, 14))
  } else if (style === 'mesh') {
    const lines: React.ReactNode[] = []
    for (let d = -33; d <= 33; d += 8.25) {
      lines.push(<line key={`v${d}`} x1={d} y1={-36} x2={d} y2={36} stroke={mid} strokeWidth={3.2} />)
      lines.push(<line key={`h${d}`} x1={-36} y1={d} x2={36} y2={d} stroke={mid} strokeWidth={3.2} />)
      lines.push(<line key={`d${d}`} x1={d - 20} y1={-36} x2={d + 20} y2={36} stroke={dark} strokeWidth={1.2} opacity={0.5} />)
    }
    spokes = (
      <g clipPath={g('rimclip')}>
        {lines}
        <circle r={34.5} fill="none" stroke={g('lip')} strokeWidth={4} />
      </g>
    )
  }

  return (
    <svg viewBox="-60 -60 120 120" className={className ?? 'wheel-svg h-full w-full'} aria-hidden>
      <defs>
        <radialGradient id={`tire-${uid}`} cx="0.38" cy="0.34" r="0.9">
          <stop offset="0%" stopColor="#3a3f45" />
          <stop offset="55%" stopColor="#1b1e22" />
          <stop offset="100%" stopColor="#0b0c0e" />
        </radialGradient>
        <linearGradient id={`spoke-${uid}`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor={lite} />
          <stop offset="55%" stopColor={mid} />
          <stop offset="100%" stopColor={dark} />
        </linearGradient>
        <linearGradient id={`lip-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={lite} />
          <stop offset="50%" stopColor={mid} />
          <stop offset="100%" stopColor={shade(colorHex, -12)} />
        </linearGradient>
        <radialGradient id={`disc-${uid}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#c9ced4" />
          <stop offset="70%" stopColor="#9aa1a9" />
          <stop offset="100%" stopColor="#767d86" />
        </radialGradient>
        <clipPath id={`rimclip-${uid}`}>
          <circle r={34} />
        </clipPath>
      </defs>

      {/* tire */}
      <circle r={59} fill={g('tire')} />
      <circle r={55.5} fill="none" stroke="#000" strokeWidth={5} strokeDasharray="6 5" opacity={0.45} />
      <circle r={47.5} fill="none" stroke="#23262b" strokeWidth={7} />
      <circle r={44} fill="none" stroke="#000" strokeWidth={1.4} opacity={0.5} />
      <path d="M -40 -38 A 55 55 0 0 1 8 -54" fill="none" stroke="#fff" strokeWidth={3} opacity={0.13} strokeLinecap="round" />

      {/* cavity + brake */}
      <circle r={39} fill="#07080a" />
      <circle r={30} fill={g('disc')} />
      <circle r={26.5} fill="none" stroke="#6d747d" strokeWidth={3.5} strokeDasharray="2.5 7" opacity={0.8} />
      <circle r={30} fill="none" stroke="#7d848d" strokeWidth={1.2} />
      <g transform="rotate(35)">
        <rect x={21} y={-7} width={14} height={14} rx={3} fill="#d92d20" stroke="#8f1d14" strokeWidth={1} />
      </g>

      {/* spokes */}
      {spokes}

      {/* lip + hub */}
      <circle r={36.5} fill="none" stroke={g('lip')} strokeWidth={2.6} />
      <circle r={10.5} fill={g('spoke')} stroke={dark} strokeWidth={1.2} />
      {Array.from({ length: 5 }, (_, i) => {
        const a = ((i * 72 - 90) * Math.PI) / 180
        return <circle key={i} cx={Math.cos(a) * 6} cy={Math.sin(a) * 6} r={1.8} fill={lug} />
      })}
      <circle r={3} fill={lug} />
    </svg>
  )
}

// small standalone rim preview for pickers
export function RimPreview({ style, colorHex, size = 56 }: { style: RimStyleId; colorHex: string; size?: number }) {
  return (
    <div style={{ width: size, height: size }} aria-hidden>
      <Rim style={style} colorHex={colorHex} className="h-full w-full" />
    </div>
  )
}
