import { useMemo, useState } from 'react'
import type { AttendanceStatus } from '../types/attendance'
import { STATUS_META } from '../utils/status'
import { parseISODate, toISODate, todayISO } from '../utils/date'
import Icon from './Icon'

interface MonthCalendarProps {
  marks: Map<string, AttendanceStatus[]>
  selected?: string
  onSelect: (iso: string) => void
}

const HEAD = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

/** Month grid (Monday first) with a dot per class on each day. */
function MonthCalendar({ marks, selected, onSelect }: MonthCalendarProps) {
  const today = todayISO()
  const [cursor, setCursor] = useState(() => {
    const d = parseISODate(selected ?? today)
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  const cells = useMemo(() => {
    const year = cursor.getFullYear()
    const month = cursor.getMonth()
    const lead = (new Date(year, month, 1).getDay() + 6) % 7 // Monday = 0
    const days = new Date(year, month + 1, 0).getDate()
    const list: (string | null)[] = Array.from({ length: lead }, () => null)
    for (let d = 1; d <= days; d++) list.push(toISODate(new Date(year, month, d)))
    while (list.length % 7) list.push(null)
    return list
  }, [cursor])

  const monthSummary = useMemo(() => {
    let p = 0,
      a = 0
    for (const iso of cells) {
      if (!iso) continue
      for (const s of marks.get(iso) ?? []) {
        if (s === 'Present' || s === 'Proxy') p++
        else if (s === 'Absent') a++
      }
    }
    return { p, a }
  }, [cells, marks])

  const isCurrentMonth =
    cursor.getFullYear() === parseISODate(today).getFullYear() && cursor.getMonth() === parseISODate(today).getMonth()

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() - 1, 1))}
          aria-label="Previous month"
          className="pressable flex h-10 w-10 items-center justify-center rounded-full bg-surface-2"
        >
          <Icon name="chevron-left" size={18} />
        </button>
        <div className="text-center">
          <p className="text-[15px] font-bold">{cursor.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</p>
          <p className="text-[11.5px] text-ink-3">
            {monthSummary.p} attended · {monthSummary.a} missed
          </p>
        </div>
        <button
          onClick={() => setCursor((c) => new Date(c.getFullYear(), c.getMonth() + 1, 1))}
          disabled={isCurrentMonth}
          aria-label="Next month"
          className="pressable flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 disabled:opacity-30"
        >
          <Icon name="chevron-right" size={18} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {HEAD.map((h, i) => (
          <span key={i} className="pb-1 text-[11px] font-semibold text-ink-3">
            {h}
          </span>
        ))}
        {cells.map((iso, i) => {
          if (!iso) return <span key={i} />
          const statuses = marks.get(iso) ?? []
          const future = iso > today
          const isSel = iso === selected
          const isToday = iso === today
          const absent = statuses.includes('Absent')
          const attended = statuses.some((s) => s === 'Present' || s === 'Proxy')
          return (
            <button
              key={iso}
              disabled={future}
              onClick={() => onSelect(iso)}
              className={`relative flex aspect-square flex-col items-center justify-center rounded-xl text-[13px] font-semibold transition-colors disabled:opacity-25 ${
                isSel
                  ? 'bg-ink text-bg'
                  : absent && !attended
                    ? 'bg-st-absent/12'
                    : attended && !absent
                      ? 'bg-st-present/12'
                      : statuses.length
                        ? 'bg-surface-2'
                        : ''
              } ${isToday && !isSel ? 'ring-1 ring-ink/40' : ''}`}
            >
              <span className="num">{parseISODate(iso).getDate()}</span>
              <span className="absolute bottom-1 flex gap-0.5">
                {statuses.slice(0, 3).map((s, j) => (
                  <span key={j} className="h-1 w-1 rounded-full" style={{ background: STATUS_META[s].color }} />
                ))}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default MonthCalendar
