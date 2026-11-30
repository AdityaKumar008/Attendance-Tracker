import { useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { AttendanceRecord, AttendanceStatus, ClassSlot } from '../types/attendance'
import { calculateStats, projectPercent, standingCopy } from '../utils/attendanceCalc'
import { addRecord, deleteCourseCascade } from '../utils/actions'
import { formatDate, formatTime, minutesOf, relativeDayLabel, WEEKDAYS_SHORT, WEEK_ORDER } from '../utils/date'
import { STANDING_META, STATUSES, STATUS_META, courseColor } from '../utils/status'
import { useToast } from '../context/toast'
import { useNow } from '../hooks/useNow'
import CourseIcon from '../utils/courseIcon'
import PageHeader from '../components/PageHeader'
import Ring from '../components/Ring'
import Icon from '../components/Icon'
import WeekStrip from '../components/WeekStrip'
import StatusPicker from '../components/StatusPicker'
import MonthCalendar from '../components/MonthCalendar'
import RecordSheet from '../components/RecordSheet'
import CourseFormSheet from '../components/CourseFormSheet'
import SlotSheet from '../components/SlotSheet'
import ConfirmDialog from '../components/ConfirmDialog'
import Sheet from '../components/Sheet'
import { EmptyState, IconButton, PrimaryButton, Segmented, SectionTitle, Stepper } from '../components/ui'
import { toISODate } from '../utils/date'

function CourseDetail() {
  const { courseId } = useParams()
  const id = Number(courseId)
  const navigate = useNavigate()
  const toast = useToast()
  const now = useNow()
  const today = toISODate(now)

  const course = useLiveQuery(() => (Number.isFinite(id) ? db.courses.get(id).then((c) => c ?? null) : null), [id])
  const records = useLiveQuery(() => db.attendanceRecords.where('courseId').equals(id).toArray(), [id])
  const slots = useLiveQuery(() => db.slots.where('courseId').equals(id).toArray(), [id])

  const [date, setDate] = useState(today)
  const [status, setStatus] = useState<AttendanceStatus | ''>('')
  const [note, setNote] = useState('')
  const [proxyBy, setProxyBy] = useState('')
  const [showNote, setShowNote] = useState(false)
  const [historyView, setHistoryView] = useState<'list' | 'calendar'>('list')
  const [filter, setFilter] = useState<AttendanceStatus | 'All'>('All')
  const [calendarDay, setCalendarDay] = useState<string | undefined>(undefined)
  const [editRecord, setEditRecord] = useState<AttendanceRecord | null>(null)
  const [menu, setMenu] = useState(false)
  const [editCourse, setEditCourse] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)
  const [slotSheet, setSlotSheet] = useState<{ slot?: ClassSlot } | null>(null)
  const [attendNext, setAttendNext] = useState(0)
  const [missNext, setMissNext] = useState(0)
  const markRef = useRef<HTMLDivElement>(null)

  const sorted = useMemo(
    () => [...(records ?? [])].sort((a, b) => (a.date === b.date ? (b.id ?? 0) - (a.id ?? 0) : a.date < b.date ? 1 : -1)),
    [records],
  )

  const marks = useMemo(() => {
    const m = new Map<string, AttendanceStatus[]>()
    for (const r of [...sorted].reverse()) {
      const list = m.get(r.date)
      if (list) list.push(r.status)
      else m.set(r.date, [r.status])
    }
    return m
  }, [sorted])

  const stats = useMemo(() => calculateStats(records ?? [], course?.attendanceCriteria), [records, course?.attendanceCriteria])

  const grouped = useMemo(() => {
    const list = sorted.filter((r) => filter === 'All' || r.status === filter)
    const groups: { key: string; label: string; items: AttendanceRecord[] }[] = []
    for (const r of list) {
      const key = r.date.slice(0, 7)
      let g = groups[groups.length - 1]
      if (!g || g.key !== key) {
        g = { key, label: formatDate(`${key}-01`, { month: 'long', year: 'numeric' }), items: [] }
        groups.push(g)
      }
      g.items.push(r)
    }
    return groups
  }, [sorted, filter])

  if (course === null) {
    return (
      <div className="min-h-dvh">
        <PageHeader back title="Course" />
        <main className="mx-auto max-w-lg px-5 pt-4">
          <EmptyState
            icon="alert"
            title="Course not found"
            text="It may have been deleted."
            action={<PrimaryButton onClick={() => navigate('/', { replace: true })}>Back to Home</PrimaryButton>}
          />
        </main>
      </div>
    )
  }

  if (!course || !records) {
    return (
      <div className="min-h-dvh">
        <PageHeader back title="" />
        <main className="mx-auto max-w-lg px-5">
          <div className="card h-56 animate-pulse" />
        </main>
      </div>
    )
  }

  const standing = STANDING_META[stats.standing]
  const copy = standingCopy(stats)
  const color = courseColor(course.color, course.id)
  const projected = projectPercent(stats, attendNext, missNext)
  const planning = attendNext + missNext > 0
  const dayRecords = marks.get(date) ?? []
  const weeklySlots = [...(slots ?? [])].sort(
    (a, b) => WEEK_ORDER.indexOf(a.day) - WEEK_ORDER.indexOf(b.day) || minutesOf(a.start) - minutesOf(b.start),
  )
  const counts: Record<AttendanceStatus, number> = {
    Present: stats.present,
    Absent: stats.absent,
    Proxy: stats.proxy,
    'Class Cancelled': stats.noClass,
    'No Attendance': stats.noAttendance,
  }

  const save = async () => {
    if (!status) return
    const recId = await addRecord(id, status, date, note, proxyBy)
    navigator.vibrate?.(12)
    toast({
      message: `${STATUS_META[status].label} · ${relativeDayLabel(date)}`,
      actionLabel: 'Undo',
      onAction: () => db.attendanceRecords.delete(recId),
    })
    setStatus('')
    setNote('')
    setProxyBy('')
    setShowNote(false)
  }

  const markDay = (iso: string) => {
    setDate(iso)
    markRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-dvh pb-16">
      <PageHeader
        back
        wrap
        eyebrow={course.code || 'Course'}
        title={course.name}
        right={<IconButton icon="more" label="Course options" onClick={() => setMenu(true)} />}
      />

      <main className="mx-auto max-w-lg px-5">
        {/* ---------- Hero ---------- */}
        <section className="card rise overflow-hidden p-5">
          <div className="flex items-center gap-5">
            <Ring value={stats.attendancePercent} size={124} stroke={11} color={standing.color} marker={stats.target}>
              <span className="num text-[28px] font-extrabold leading-none">
                {stats.totalClasses ? `${stats.attendancePercent}%` : '—'}
              </span>
              <span className="mt-1 text-[11px] font-semibold text-ink-3">target {stats.target}%</span>
            </Ring>
            <div className="min-w-0 flex-1">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-2xl text-[#111214]" style={{ background: color }}>
                <CourseIcon name={course.name} code={course.code} size={20} />
              </div>
              <p className={`text-[19px] font-extrabold leading-tight tracking-tight ${standing.text}`}>{copy.title}</p>
              <p className="mt-1 text-[13px] leading-snug text-ink-2">{copy.detail}</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <Tile label="Attended" value={stats.attended} sub={`/${stats.totalClasses}`} />
            <Tile label="Missed" value={stats.absent} tone="text-st-absent" />
            <Tile
              label={stats.standing === 'danger' ? 'Need' : 'Can skip'}
              value={stats.standing === 'danger' ? stats.classesNeeded : stats.classesCanLeave}
              tone={standing.text}
            />
          </div>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {STATUSES.map((s) => (
              <CountTile key={s} label={STATUS_META[s].label} value={counts[s]} color={STATUS_META[s].color} />
            ))}
            <CountTile label="All entries" value={records.length} />
          </div>
        </section>

        {/* ---------- Mark ---------- */}
        <div ref={markRef} className="scroll-mt-24" />
        <SectionTitle>Mark attendance</SectionTitle>
        <section className="card p-4">
          <WeekStrip value={date} onChange={setDate} marks={marks} />
          <p className="mt-3 mb-3 flex flex-wrap items-center gap-1.5 px-1 text-[12.5px] text-ink-2">
            <span className="font-semibold text-ink">{relativeDayLabel(date)}</span>
            {dayRecords.length > 0 ? (
              <>
                · already marked
                {dayRecords.map((s, i) => (
                  <span key={i} className={`font-semibold ${STATUS_META[s].text}`}>
                    {STATUS_META[s].label}
                  </span>
                ))}
                <span className="text-ink-3">(saving adds another class)</span>
              </>
            ) : (
              <span className="text-ink-3">· nothing marked yet</span>
            )}
          </p>
          <StatusPicker value={status} onChange={setStatus} />
          {status === 'Proxy' && (
            <input
              value={proxyBy}
              onChange={(e) => setProxyBy(e.target.value.slice(0, 40))}
              placeholder="Proxy given by (optional)"
              className="field mt-3"
            />
          )}
          {showNote ? (
            <div className="mt-3">
              <input
                autoFocus
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, 120))}
                placeholder="Add a note…"
                className="field"
                enterKeyHint="done"
              />
              <p className="mt-1 px-1 text-right text-[11px] text-ink-3">{note.length}/120</p>
            </div>
          ) : (
            <button onClick={() => setShowNote(true)} className="mt-3 flex items-center gap-1.5 px-1 text-[13px] font-semibold text-ink-2">
              <Icon name="plus" size={15} /> Add a note
            </button>
          )}
          <PrimaryButton onClick={save} disabled={!status} className="mt-4">
            <Icon name="check" size={18} />
            {status ? `Save as ${STATUS_META[status].label}` : 'Choose a status'}
          </PrimaryButton>
        </section>

        {/* ---------- Planner ---------- */}
        <SectionTitle>Plan ahead</SectionTitle>
        <section className="card p-4">
          <div className="flex items-center justify-between gap-3 py-1">
            <div>
              <p className="text-[14px] font-bold">Attend next</p>
              <p className="text-[12px] text-ink-3">classes</p>
            </div>
            <Stepper value={attendNext} onChange={setAttendNext} min={0} max={99} />
          </div>
          <div className="my-2 h-px bg-line" />
          <div className="flex items-center justify-between gap-3 py-1">
            <div>
              <p className="text-[14px] font-bold">Miss next</p>
              <p className="text-[12px] text-ink-3">classes</p>
            </div>
            <Stepper value={missNext} onChange={setMissNext} min={0} max={99} />
          </div>
          <div
            className={`mt-3 flex items-center gap-3 rounded-2xl border p-3.5 ${
              !planning ? 'border-line bg-surface-2' : projected >= stats.target ? STANDING_META.safe.soft : STANDING_META.danger.soft
            }`}
          >
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-ink-2">{planning ? 'You would be at' : 'Right now'}</p>
              <p
                className={`num text-[26px] font-extrabold leading-tight ${
                  !planning ? '' : projected >= stats.target ? 'text-st-present' : 'text-st-absent'
                }`}
              >
                {planning || stats.totalClasses ? `${planning ? projected : stats.attendancePercent}%` : '—'}
              </p>
            </div>
            <p className="max-w-[55%] text-right text-[12.5px] leading-snug text-ink-2">
              {!planning
                ? 'Use the steppers to see where your attendance would land.'
                : projected >= stats.target
                  ? `Still at or above your ${stats.target}% target.`
                  : `Below your ${stats.target}% target.`}
            </p>
          </div>
          {planning && (
            <button
              onClick={() => {
                setAttendNext(0)
                setMissNext(0)
              }}
              className="mt-2 w-full py-1.5 text-[12.5px] font-semibold text-ink-3"
            >
              Reset
            </button>
          )}
        </section>

        {/* ---------- Weekly classes ---------- */}
        <SectionTitle
          action={
            <button onClick={() => setSlotSheet({})} className="flex items-center gap-1 text-[13px] font-semibold text-accent-text">
              <Icon name="plus" size={15} /> Add
            </button>
          }
        >
          Weekly classes
        </SectionTitle>
        {weeklySlots.length ? (
          <div className="grid grid-cols-2 gap-2">
            {weeklySlots.map((s) => (
              <button
                key={s.id}
                onClick={() => setSlotSheet({ slot: s })}
                className="card pressable min-w-0 px-3.5 py-3 text-left"
              >
                <p className="text-[12px] font-bold text-ink-3 uppercase">{WEEKDAYS_SHORT[s.day]}</p>
                <p className="num text-[15px] leading-tight font-bold">{formatTime(s.start)}</p>
                <p className="num text-[12px] text-ink-2">to {formatTime(s.end)}</p>
                {s.room && <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-snug break-words text-ink-3">{s.room}</p>}
              </button>
            ))}
          </div>
        ) : (
          <button onClick={() => setSlotSheet({})} className="card pressable flex w-full items-center gap-3 p-4 text-left">
            <Icon name="clock" size={20} className="text-ink-3" />
            <span className="flex-1 text-[13.5px] text-ink-2">Add when this class happens to see it on Home each day.</span>
          </button>
        )}

        {/* ---------- History ---------- */}
        <SectionTitle action={<span className="text-[13px] font-medium text-ink-3">{records.length} entries</span>}>History</SectionTitle>
        <Segmented
          value={historyView}
          onChange={setHistoryView}
          options={[
            { value: 'list', label: <><Icon name="list" size={16} /> List</> },
            { value: 'calendar', label: <><Icon name="calendar" size={16} /> Calendar</> },
          ]}
          className="mb-3"
        />

        {historyView === 'list' ? (
          <>
            <div className="mb-3 grid grid-cols-3 gap-1.5" role="group" aria-label="Filter entries">
              {(['All', ...STATUSES] as const).map((opt) => {
                const active = filter === opt
                return (
                  <button
                    key={opt}
                    onClick={() => setFilter(opt)}
                    aria-pressed={active}
                    className={`pressable flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-xl border px-2 py-1.5 text-[12.5px] font-semibold ${
                      active ? 'border-transparent bg-ink text-bg' : 'border-line bg-surface text-ink-2'
                    }`}
                  >
                    {opt !== 'All' && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: STATUS_META[opt].color }} />}
                    <span className="min-w-0 leading-tight break-words">{opt === 'All' ? 'All' : STATUS_META[opt].label}</span>
                    <span className="num shrink-0 opacity-60">{opt === 'All' ? records.length : counts[opt]}</span>
                  </button>
                )
              })}
            </div>
            {records.length === 0 ? (
              <EmptyState icon="calendar" title="No entries yet" text="Classes you mark will appear here." />
            ) : grouped.length === 0 ? (
              <EmptyState icon="filter" title="Nothing here" text="No entries match this filter." />
            ) : (
              grouped.map((g) => (
                <div key={g.key} className="mb-4">
                  <p className="mb-2 px-1 text-[12px] font-bold tracking-wide text-ink-3 uppercase">{g.label}</p>
                  <div className="card divide-y divide-line overflow-hidden">
                    {g.items.map((r) => (
                      <RecordRow key={r.id} record={r} onClick={() => setEditRecord(r)} />
                    ))}
                  </div>
                </div>
              ))
            )}
          </>
        ) : (
          <section className="card p-4">
            <MonthCalendar marks={marks} selected={calendarDay} onSelect={setCalendarDay} />
            {calendarDay && (
              <div className="mt-4 border-t border-line pt-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <p className="text-[14px] font-bold">{formatDate(calendarDay, { weekday: 'long', day: 'numeric', month: 'short' })}</p>
                  <button onClick={() => markDay(calendarDay)} className="flex items-center gap-1 text-[13px] font-semibold text-accent-text">
                    <Icon name="plus" size={15} /> Mark this day
                  </button>
                </div>
                {sorted.filter((r) => r.date === calendarDay).length === 0 ? (
                  <p className="text-[13px] text-ink-3">Nothing marked.</p>
                ) : (
                  <div className="divide-y divide-line">
                    {sorted
                      .filter((r) => r.date === calendarDay)
                      .map((r) => (
                        <RecordRow key={r.id} record={r} onClick={() => setEditRecord(r)} compact />
                      ))}
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {menu && (
        <Sheet title="Course options" subtitle={[course.name, course.code].filter(Boolean).join(' · ')} onClose={() => setMenu(false)}>
          <div className="flex flex-col gap-2 pb-2">
            <MenuItem
              icon="check"
              label="Mark attendance"
              hint="Jump to the marking panel"
              onClick={() => {
                setMenu(false)
                setDate(today)
                window.setTimeout(() => markRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 250)
              }}
            />
            <MenuItem
              icon="edit"
              label="Edit course"
              hint="Name, code, target, colour"
              onClick={() => {
                setMenu(false)
                setEditCourse(true)
              }}
            />
            <MenuItem
              icon="clock"
              label="Add to timetable"
              hint="Weekly class time"
              onClick={() => {
                setMenu(false)
                setSlotSheet({})
              }}
            />
            <MenuItem
              icon="refresh"
              label="Clear all entries"
              hint="Start fresh, keep the course"
              onClick={() => {
                setMenu(false)
                setConfirmClear(true)
              }}
            />
            <MenuItem
              icon="trash"
              label="Delete course"
              hint="Removes the course and its attendance"
              danger
              onClick={() => {
                setMenu(false)
                setConfirmDelete(true)
              }}
            />
          </div>
        </Sheet>
      )}
      {editCourse && <CourseFormSheet course={course} onClose={() => setEditCourse(false)} />}
      {slotSheet && <SlotSheet slot={slotSheet.slot} defaultCourseId={id} onClose={() => setSlotSheet(null)} />}
      {editRecord && <RecordSheet record={editRecord} onClose={() => setEditRecord(null)} />}
      {confirmClear && (
        <ConfirmDialog
          title="Clear all entries?"
          message={`Removes all ${records.length} attendance ${records.length === 1 ? 'entry' : 'entries'} for ${course.name}. The course, its target and timetable stay.`}
          confirmLabel="Clear"
          onConfirm={async () => {
            setConfirmClear(false)
            const copies = records.map((r) => ({ ...r }))
            await db.attendanceRecords.where('courseId').equals(id).delete()
            toast({
              message: `Cleared ${copies.length} ${copies.length === 1 ? 'entry' : 'entries'}`,
              actionLabel: 'Undo',
              duration: 6000,
              onAction: () => db.attendanceRecords.bulkAdd(copies),
            })
          }}
          onCancel={() => setConfirmClear(false)}
        />
      )}
      {confirmDelete && (
        <ConfirmDialog
          title={`Delete ${course.name}?`}
          message={`This permanently deletes the course, its ${records.length} attendance ${
            records.length === 1 ? 'entry' : 'entries'
          } and its timetable slots. Consider exporting a backup first.`}
          onConfirm={async () => {
            setConfirmDelete(false)
            await deleteCourseCascade(id)
            toast({ message: `${course.name} deleted` })
            navigate('/', { replace: true })
          }}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </div>
  )
}

function Tile({ label, value, sub, tone = '' }: { label: string; value: number; sub?: string; tone?: string }) {
  return (
    <div className="min-w-0 rounded-2xl bg-surface-2 px-2.5 py-3">
      <p className={`num text-[22px] font-extrabold leading-none ${tone}`}>
        {value}
        {sub && <span className="text-[13px] font-semibold text-ink-3">{sub}</span>}
      </p>
      <p className="mt-1.5 text-[11px] leading-tight font-semibold break-words text-ink-3">{label}</p>
    </div>
  )
}

function CountTile({ label, value, color }: { label: string; value: number; color?: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-line px-2 py-2">
      <p className="flex items-start gap-1.5 text-[11.5px] leading-tight font-semibold text-ink-3">
        {color && <span className="mt-[3px] h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />}
        <span className="min-w-0 break-words">{label}</span>
      </p>
      <p className="num mt-0.5 text-[17px] font-extrabold leading-tight">{value}</p>
    </div>
  )
}

function RecordRow({ record, onClick, compact }: { record: AttendanceRecord; onClick: () => void; compact?: boolean }) {
  const meta = STATUS_META[record.status]
  return (
    <button onClick={onClick} className={`flex w-full items-center gap-3 text-left active:bg-surface-2 ${compact ? 'py-2.5' : 'px-3.5 py-3'}`}>
      {!compact && (
        <div className="flex w-10 shrink-0 flex-col items-center rounded-xl bg-surface-2 py-1.5">
          <span className="num text-[16px] font-extrabold leading-none">{Number(record.date.slice(8))}</span>
          <span className="mt-0.5 text-[10px] font-semibold text-ink-3 uppercase">{formatDate(record.date, { weekday: 'short' })}</span>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-[14px] font-semibold">
          {compact
            ? STATUS_META[record.status].hint
            : ['Today', 'Yesterday'].includes(relativeDayLabel(record.date))
              ? relativeDayLabel(record.date)
              : formatDate(record.date, { weekday: 'long' })}
        </p>
        {(record.note || record.proxyBy) && (
          <p className="line-clamp-2 text-[12.5px] leading-snug break-words text-ink-2">
            {record.proxyBy && `by ${record.proxyBy}`}
            {record.proxyBy && record.note && ' · '}
            {record.note}
          </p>
        )}
      </div>
      <span
        className={`inline-flex min-h-7 shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11.5px] font-bold whitespace-nowrap ${meta.soft} ${meta.text}`}
      >
        {meta.label}
      </span>
    </button>
  )
}

function MenuItem({ icon, label, hint, onClick, danger }: { icon: string; label: string; hint: string; onClick: () => void; danger?: boolean }) {
  return (
    <button onClick={onClick} className="pressable flex w-full items-center gap-3.5 rounded-2xl bg-surface-2 p-3 text-left">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-st-absent/12 text-st-absent' : 'bg-surface text-ink'}`}
      >
        <Icon name={icon} size={19} />
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-[14.5px] font-bold ${danger ? 'text-st-absent' : ''}`}>{label}</span>
        <span className="block text-[12.5px] leading-snug text-ink-3">{hint}</span>
      </span>
    </button>
  )
}

export default CourseDetail
