interface CourseCardProps {
    name: string
    code: string
    attendancePercent: number
    totalClasses: number
    classesCanLeave: number
    colorTheme: 'blue' | 'green' | 'purple' | 'red' | 'orange'
    onClick?: () => void
    onDeleteClick?: () => void
}

const themeStyles = {
    blue: {
        bg: 'bg-blue-950/40',
        border: 'border-blue-500/30',
        ring: '#3b82f6',
        badge: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    },
    green: {
        bg: 'bg-emerald-950/40',
        border: 'border-emerald-500/30',
        ring: '#10b981',
        badge: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
    },
    purple: {
        bg: 'bg-violet-950/40',
        border: 'border-violet-500/30',
        ring: '#8b5cf6',
        badge: 'bg-violet-500/20 text-violet-400 border-violet-500/40',
    },
    red: {
        bg: 'bg-rose-950/40',
        border: 'border-rose-500/30',
        ring: '#f43f5e',
        badge: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
    },
    orange: {
        bg: 'bg-amber-950/40',
        border: 'border-amber-500/30',
        ring: '#f59e0b',
        badge: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
    },
}

function CourseCard({
    name,
    code,
    attendancePercent,
    totalClasses,
    classesCanLeave,
    colorTheme,
    onClick,
    onDeleteClick,
}: CourseCardProps) {
    const theme = themeStyles[colorTheme]
    const circumference = 2 * Math.PI * 26
    const offset = circumference - (attendancePercent / 100) * circumference

    return (
        <div className={`rounded-2xl border ${theme.border} ${theme.bg} p-4 mb-3 cursor-pointer`} onClick={onClick}>
            <div className="mb-3 flex items-start justify-between">
                <div>
                    <h3 className="text-text-primary font-semibold text-base">{name}</h3>
                    <p className="text-text-secondary text-xs">{code}</p>
                </div>
                <button
                    onClick={(e) => {
                        e.stopPropagation()
                        onDeleteClick?.()
                    }}
                    className="text-text-secondary text-2xl font-bold leading-none px-1"
                >
                    ⋮
                </button>
            </div>

            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <svg width="64" height="64" viewBox="0 0 64 64">
                        <circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" strokeWidth="5" className="text-white/10" />
                        <circle
                            cx="32"
                            cy="32"
                            r="26"
                            fill="none"
                            stroke={theme.ring}
                            strokeWidth="5"
                            strokeDasharray={circumference}
                            strokeDashoffset={offset}
                            strokeLinecap="round"
                            transform="rotate(-90 32 32)"
                        />
                        <text x="32" y="37" textAnchor="middle" fontSize="13" fill="white" fontWeight="600">
                            {attendancePercent}%
                        </text>
                    </svg>

                    <div>
                        <p className="text-text-secondary text-xs">Attendance</p>
                        <p className="text-text-primary font-bold text-lg">{attendancePercent}%</p>
                    </div>
                </div>

                <div className={`rounded-xl border px-3 py-2 text-center ${theme.badge} text-white`}>
                    <p className="text-[10px] leading-tight opacity-80">Can Leave</p>
                    <p className="font-bold text-base leading-tight">{classesCanLeave}</p>
                    <p className="text-[10px] leading-tight opacity-80">{classesCanLeave === 1 ? 'class' : 'classes'}</p>
                </div>
            </div>

            <p className="text-text-secondary text-xs mt-3">Total Classes: {totalClasses} (P+A+Pr)</p>
        </div>
    )
}

export default CourseCard