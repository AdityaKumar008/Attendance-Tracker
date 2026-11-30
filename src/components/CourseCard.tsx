import type { CourseWithStats } from '../hooks/useCourses'
import { DEFAULT_TARGET, shortStanding } from '../utils/attendanceCalc'
import { STANDING_META, STATUS_META, courseColor } from '../utils/status'
import CourseIcon from '../utils/courseIcon'
import type { AttendanceStatus } from '../types/attendance'
import Icon from './Icon'

interface CourseCardProps {
  course: CourseWithStats
  onOpen: () => void
  onQuickMark: (status: AttendanceStatus) => void
}

function CourseCard({ course, onOpen, onQuickMark }: CourseCardProps) {
  const { stats } = course
  const standing = STANDING_META[stats.standing]
  const fill = Math.max(0, Math.min(100, stats.attendancePercent))

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === 'Enter') onOpen()
      }}
      className="card cursor-pointer p-4"
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[#111214]"
          style={{ background: courseColor(course.color, course.id) }}
        >
          <CourseIcon name={course.name} code={course.code} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-bold leading-snug break-words">{course.name}</p>
          <p className="mt-0.5 text-[12.5px] leading-snug break-words text-ink-2">
            {course.code ? `${course.code} · ` : ''}
            {stats.attended}/{stats.totalClasses} {stats.totalClasses === 1 ? 'class' : 'classes'}
            {stats.target !== DEFAULT_TARGET && ` · target ${stats.target}%`}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end">
          <p className={`num text-[22px] font-extrabold leading-none ${stats.standing === 'empty' ? 'text-ink-3' : ''}`}>
            {stats.totalClasses === 0 ? '—' : `${stats.attendancePercent}%`}
          </p>
          {course.todayRecords.length > 0 && (
            <div className="mt-1.5 flex items-center gap-1" aria-label="Marked today">
              <span className="text-[10.5px] font-semibold text-ink-3">Today</span>
              {course.todayRecords.slice(0, 3).map((r) => (
                <span
                  key={r.id}
                  className={`flex h-5 min-w-5 items-center justify-center rounded-md px-1 text-[10px] font-bold ${STATUS_META[r.status].soft} ${STATUS_META[r.status].text}`}
                >
                  {STATUS_META[r.status].letter}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* progress with target marker */}
      <div className="relative mt-3.5 h-2 rounded-full bg-surface-3">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${fill}%`, background: standing.color }}
        />
        <div className="absolute -top-1 h-4 w-0.5 rounded-full bg-ink/70" style={{ left: `calc(${stats.target}% - 1px)` }} />
      </div>

      <div className="mt-3.5 flex items-center gap-2">
        <span
          className={`inline-flex min-h-8 min-w-0 items-center gap-1.5 rounded-full border px-3 py-1 text-[12.5px] font-bold ${standing.soft} ${standing.text}`}
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: standing.color }} />
          <span className="truncate">{shortStanding(stats)}</span>
        </span>

        <div className="ml-auto flex shrink-0 gap-1.5">
          <button
            onClick={(e) => {
              e.stopPropagation()
              onQuickMark('Absent')
            }}
            aria-label={`Mark absent today in ${course.name}`}
            className="pressable flex h-10 w-10 items-center justify-center rounded-full border border-line bg-surface-2 text-st-absent"
          >
            <Icon name="x" size={18} strokeWidth={2.5} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation()
              onQuickMark('Present')
            }}
            aria-label={`Mark present today in ${course.name}`}
            className="pressable flex h-10 w-10 items-center justify-center rounded-full bg-accent text-on-accent"
          >
            <Icon name="check" size={18} strokeWidth={2.75} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default CourseCard
