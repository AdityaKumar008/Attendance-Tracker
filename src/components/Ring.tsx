import type { ReactNode } from 'react'

interface RingProps {
  value: number // 0–100
  size?: number
  stroke?: number
  color?: string
  track?: string
  /** draws a small tick at this percentage (the target) */
  marker?: number
  children?: ReactNode
}

function Ring({ value, size = 64, stroke = 6, color = 'var(--c-accent)', track = 'var(--c-surface-3)', marker, children }: RingProps) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, value))
  const offset = c * (1 - pct / 100)
  const markerAngle = marker !== undefined ? (marker / 100) * 360 - 90 : 0
  const mx = size / 2 + r * Math.cos((markerAngle * Math.PI) / 180)
  const my = size / 2 + r * Math.sin((markerAngle * Math.PI) / 180)

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} style={{ stroke: track }} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ stroke: color, transition: 'stroke-dashoffset 0.6s cubic-bezier(0.3, 0.7, 0.2, 1)' }}
        />
        {marker !== undefined && (
          <circle cx={mx} cy={my} r={Math.max(2, stroke / 3)} style={{ fill: 'var(--c-ink)' }} opacity={0.85} />
        )}
      </svg>
      {children && <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>}
    </div>
  )
}

export default Ring
