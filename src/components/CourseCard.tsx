import { getCourseIcon } from '../utils/courseIcon'

interface CourseCardProps {
    name: string
    code: string
    attendancePercent: number
    totalClasses: number
    classesCanLeave: number
    colorIndex: number
    onClick?: () => void
    onDeleteClick?: () => void
}

const tileColors = [
    'bg-blue-600',
    'bg-violet-500',
    'bg-orange-500',
    'bg-rose-500',
    'bg-cyan-500',
    'bg-emerald-500',
]

type Tone = 'green' | 'amber' | 'red' | 'neutral'

const toneStyles: Record<Tone, { box: string; num: string }> = {
    green: { box: 'bg-emerald-500/10 border-emerald-500/30', num: 'text-emerald-600' },
    amber: { box: 'bg-amber-500/10 border-amber-500/30', num: 'text-amber-600' },
    red: { box: 'bg-rose-500/10 border-rose-500/30', num: 'text-rose-600' },
    neutral: { box: 'bg-bg-elevated border-border', num: 'text-text-secondary' },
}

function CourseCard({
    name,
    code,
    attendancePercent,
    totalClasses,
    classesCanLeave,
    colorIndex,
    onClick,
    onDeleteClick,
}: CourseCardProps) {
    const size = 52
    const stroke = 5
    const radius = (size - stroke) / 2
    const circumference = 2 * Math.PI * radius
    const offset = circumference * (1 - Math.min(attendancePercent, 100) / 100)

    const ringColor =
        totalClasses === 0
            ? '#3b82f6'
            : attendancePercent > 75
              ? '#22c55e'
              : attendancePercent >= 65
                ? '#eab308'
                : '#ef4444'

    const tone: Tone =
        totalClasses === 0 ? 'neutral' : classesCanLeave >= 2 ? 'green' : classesCanLeave === 1 ? 'amber' : 'red'

    const label = `${attendancePercent}%`

    return (
        <div
            onClick={onClick}
            className="flex items-center gap-2.5 rounded-2xl border border-border bg-bg-card p-3.5 mb-3 shadow-sm cursor-pointer"
        >
            <div
                className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center text-white ${
                    tileColors[colorIndex % tileColors.length]
                }`}
            >
                {getCourseIcon(name, code)}
            </div>

            <div className="flex-1 min-w-0">
                <p className="text-text-primary font-semibold text-[15px] leading-snug break-words">{name}</p>
                <p className="text-text-secondary text-xs mt-1">
                    Total Classes: {totalClasses} <span className="text-text-muted">(P+A+Pr)</span>
                </p>
            </div>

            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    strokeWidth={stroke}
                    style={{ stroke: 'var(--color-border)' }}
                />
                <circle
                    cx={size / 2}
                    cy={size / 2}
                    r={radius}
                    fill="none"
                    stroke={ringColor}
                    strokeWidth={stroke}
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${size / 2} ${size / 2})`}
                />
                <text
                    x={size / 2}
                    y={size / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={label.length > 4 ? 11 : 13}
                    fontWeight={700}
                    style={{ fill: 'var(--color-text-primary)' }}
                >
                    {label}
                </text>
            </svg>

            <div className={`shrink-0 rounded-xl border px-2.5 py-1.5 text-center ${toneStyles[tone].box}`}>
                <p className="text-text-secondary text-[10px] leading-tight">Can Leave</p>
                <p className={`font-bold text-lg leading-tight ${toneStyles[tone].num}`}>{classesCanLeave}</p>
                <p className="text-text-secondary text-[10px] leading-tight">
                    {classesCanLeave === 1 ? 'class' : 'classes'}
                </p>
            </div>

            <button
                onClick={(e) => {
                    e.stopPropagation()
                    onDeleteClick?.()
                }}
                className="self-start p-1 -mr-1 text-text-secondary"
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                    <circle cx="5" cy="12" r="2" />
                    <circle cx="12" cy="12" r="2" />
                    <circle cx="19" cy="12" r="2" />
                </svg>
            </button>
        </div>
    )
}

export default CourseCard