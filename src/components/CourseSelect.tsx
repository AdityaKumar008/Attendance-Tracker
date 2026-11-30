import type { Course } from '../types/attendance'
import { courseColor } from '../utils/status'
import Icon from './Icon'

interface CourseSelectProps {
  id?: string
  courses: Course[]
  value: number | undefined
  onChange: (id: number | undefined) => void
  /** label for the "no course" option; omit to require a course */
  noneLabel?: string
}

/** One-row course dropdown (uses the phone's own picker), stays compact with any number of courses. */
function CourseSelect({ id, courses, value, onChange, noneLabel }: CourseSelectProps) {
  const selected = courses.find((c) => c.id === value)
  return (
    <div className="relative">
      <span
        className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 rounded-md"
        style={{ background: selected ? courseColor(selected.color, selected.id) : 'var(--c-surface-3)' }}
      />
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value ? Number(e.target.value) : undefined)}
        className={`field appearance-none truncate !pr-10 !pl-11 ${value === undefined && !noneLabel ? 'text-ink-3' : ''}`}
      >
        {noneLabel ? <option value="">{noneLabel}</option> : <option value="" disabled>Choose a course…</option>}
        {courses.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
            {c.code ? ` (${c.code})` : ''}
          </option>
        ))}
      </select>
      <Icon name="chevron-down" size={18} className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-3" />
    </div>
  )
}

export default CourseSelect
