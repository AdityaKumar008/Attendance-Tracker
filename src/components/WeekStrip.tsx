import { useMemo, useRef } from 'react'
import type { AttendanceStatus } from '../types/attendance'
import { STATUS_META } from '../utils/status'
import { addDays, formatDate, parseISODate, toISODate, todayISO, WEEKDAYS_SHORT } from '../utils/date'
import Icon from './Icon'

interface WeekStripProps {
  value: string
  onChange: (iso: string) => void
  /** statuses already recorded per date, shown as dots */
  marks?: Map<string, AttendanceStatus[]>
}

const DAYS = 6

/**
 * Date picker that never scrolls sideways: the last six days in a fixed row,
 * plus a calendar button for anything older.
 */
function WeekStrip({ value, onChange, marks }: WeekStripProps) {
  const dateInput = useRef<HTMLInputElement>(null)
  const today = todayISO()

  const dates = useMemo(() => {
    const end = parseISODate(today)
    const list = Array.from({ length: DAYS }, (_, i) => toISODate(addDays(end, i - DAYS + 1)))
    // An older date picked from the calendar takes the first slot so it stays visible.
    if (value < list[0]) list[0] = value
    return list
  }, [today, value])

  const openPicker = () => {
    const input = dateInput.current
    if (!input) return
    try {
      input.showPicker()
    } catch {
      input.focus()
      input.click()
    }
  }

  return (
    <div className="grid grid-cols-7 gap-1.5">
      {dates.map((iso, i) => {
        const d = parseISODate(iso)
        const selected = iso === value
        const isToday = iso === today
        const older = i === 0 && iso < toISODate(addDays(parseISODate(today), -(DAYS - 1)))
        const statuses = marks?.get(iso) ?? []
        return (
          <button
            key={iso}
            type="button"
            onClick={() => onChange(iso)}
            aria-pressed={selected}
            aria-label={formatDate(iso, { weekday: 'long', day: 'numeric', month: 'long' })}
            className={`pressable flex min-w-0 flex-col items-center justify-center rounded-2xl border px-0.5 py-2 ${
              selected ? 'border-transparent bg-ink text-bg' : isToday ? 'border-accent-text/50 bg-surface-2' : 'border-line bg-surface-2'
            }`}
          >
            <span className={`text-[10.5px] font-semibold uppercase ${selected ? 'opacity-70' : isToday ? 'text-accent-text' : 'text-ink-3'}`}>
              {older ? formatDate(iso, { month: 'short' }) : WEEKDAYS_SHORT[d.getDay()]}
            </span>
            <span className="num mt-0.5 text-[16px] font-bold leading-none">{d.getDate()}</span>
            <span className="mt-1.5 flex h-1.5 gap-0.5">
              {statuses.slice(0, 3).map((s, j) => (
                <span key={j} className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_META[s].color }} />
              ))}
            </span>
          </button>
        )
      })}
      <div className="relative">
        <button
          type="button"
          onClick={openPicker}
          aria-label="Pick an older date"
          className="pressable flex h-full w-full flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-surface-2 text-ink-2"
        >
          <Icon name="calendar" size={17} />
          <span className="text-[10px] font-semibold">Older</span>
        </button>
        <input
          ref={dateInput}
          type="date"
          max={today}
          value={value}
          onChange={(e) => e.target.value && onChange(e.target.value > today ? today : e.target.value)}
          className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

export default WeekStrip
