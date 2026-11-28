import { useEffect, useMemo, useRef } from 'react'
import type { AttendanceStatus } from '../types/attendance'
import { STATUS_META } from '../utils/status'
import { addDays, formatDate, parseISODate, toISODate, todayISO, WEEKDAYS_SHORT } from '../utils/date'
import Icon from './Icon'

interface WeekStripProps {
  value: string
  onChange: (iso: string) => void
  /** statuses already recorded per date, shown as dots */
  marks?: Map<string, AttendanceStatus[]>
  days?: number
}

/** Horizontal date picker (last few weeks, newest on the right) + a calendar button for older dates. */
function WeekStrip({ value, onChange, marks, days = 21 }: WeekStripProps) {
  const scroller = useRef<HTMLDivElement>(null)
  const dateInput = useRef<HTMLInputElement>(null)
  const today = todayISO()

  const dates = useMemo(() => {
    const end = parseISODate(today)
    return Array.from({ length: days }, (_, i) => toISODate(addDays(end, i - days + 1)))
  }, [today, days])

  const outOfRange = value < dates[0]

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const selected = el.querySelector<HTMLElement>('[data-selected="true"]')
    if (selected) {
      el.scrollTo({ left: selected.offsetLeft - el.clientWidth + selected.offsetWidth + 8, behavior: 'instant' as ScrollBehavior })
    } else {
      el.scrollLeft = el.scrollWidth
    }
    // only on mount – later changes are user-driven
  }, [])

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
    <div className="flex items-stretch gap-2">
      <div ref={scroller} className="no-scrollbar -ml-1 flex flex-1 gap-1.5 overflow-x-auto py-1 pl-1">
        {outOfRange && (
          <DateCell iso={value} selected onClick={() => onChange(value)} statuses={marks?.get(value)} wide />
        )}
        {dates.map((iso) => (
          <DateCell key={iso} iso={iso} selected={iso === value} isToday={iso === today} onClick={() => onChange(iso)} statuses={marks?.get(iso)} />
        ))}
      </div>
      <div className="relative shrink-0 py-1">
        <button
          type="button"
          onClick={openPicker}
          aria-label="Pick another date"
          className="pressable flex h-full w-12 flex-col items-center justify-center gap-1 rounded-2xl border border-line bg-surface-2 text-ink-2"
        >
          <Icon name="calendar" size={18} />
          <span className="text-[10px] font-semibold">More</span>
        </button>
        <input
          ref={dateInput}
          type="date"
          max={today}
          value={value}
          onChange={(e) => e.target.value && onChange(e.target.value > today ? today : e.target.value)}
          className="pointer-events-none absolute inset-0 opacity-0"
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>
    </div>
  )
}

function DateCell({
  iso,
  selected,
  isToday,
  onClick,
  statuses,
  wide,
}: {
  iso: string
  selected: boolean
  isToday?: boolean
  onClick: () => void
  statuses?: AttendanceStatus[]
  wide?: boolean
}) {
  const d = parseISODate(iso)
  return (
    <button
      type="button"
      data-selected={selected}
      onClick={onClick}
      className={`pressable flex shrink-0 flex-col items-center justify-center rounded-2xl border py-2 ${wide ? 'w-16' : 'w-12'} ${
        selected ? 'border-transparent bg-ink text-bg' : 'border-line bg-surface-2 text-ink'
      }`}
    >
      <span className={`text-[10.5px] font-semibold uppercase ${selected ? 'opacity-70' : 'text-ink-3'}`}>
        {wide ? formatDate(iso, { month: 'short' }) : isToday ? 'Today' : WEEKDAYS_SHORT[d.getDay()]}
      </span>
      <span className="num mt-0.5 text-[17px] font-bold leading-none">{d.getDate()}</span>
      <span className="mt-1.5 flex h-1.5 gap-0.5">
        {(statuses ?? []).slice(0, 3).map((s, i) => (
          <span key={i} className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_META[s].color }} />
        ))}
      </span>
    </button>
  )
}

export default WeekStrip
