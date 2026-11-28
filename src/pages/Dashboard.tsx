import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import { useCourses, type CourseWithStats } from '../hooks/useCourses'
import { useProfile } from '../hooks/useProfile'
import { useNow } from '../hooks/useNow'
import { useToast } from '../context/toast'
import type { AttendanceStatus, ClassSlot } from '../types/attendance'
import { addRecord } from '../utils/actions'
import { daysBetween, formatDate, formatTime, greeting, minutesOf, toISODate } from '../utils/date'
import { STATUS_META, courseColor } from '../utils/status'
import { readPref, writePref } from '../utils/prefs'
import PageHeader from '../components/PageHeader'
import CourseCard from '../components/CourseCard'
import CourseFormSheet from '../components/CourseFormSheet'
import MarkAttendanceSheet from '../components/MarkAttendanceSheet'
import Icon from '../components/Icon'
import { Avatar, EmptyState, IconButton, PrimaryButton, SectionTitle } from '../components/ui'

type SortMode = 'added' | 'lowest' | 'name'
const SORT_LABEL: Record<SortMode, string> = { added: 'Recently added', lowest: 'Lowest first', name: 'A – Z' }
const SORT_NEXT: Record<SortMode, SortMode> = { added: 'lowest', lowest: 'name', name: 'added' }

function Dashboard() {
  const navigate = useNavigate()
  const toast = useToast()
  const profile = useProfile()
  const now = useNow()
  const today = toISODate(now)
  const courses = useCourses(today)
  const weekday = now.getDay()

  const todaySlots = useLiveQuery(() => db.slots.where('day').equals(weekday).toArray(), [weekday])
  const slotCount = useLiveQuery(() => db.slots.count(), [])
  const nextExam = useLiveQuery(() => db.exams.where('date').aboveOrEqual(today).sortBy('date').then((l) => l[0]), [today])

  const [showSearch, setShowSearch] = useState(false)
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortMode>(() => (readPref('courseSort') as SortMode) || 'added')
  const [addCourse, setAddCourse] = useState(false)
  const [markFor, setMarkFor] = useState<{ courseId: number; status?: AttendanceStatus } | null>(null)

  const quickMark = async (course: CourseWithStats, status: AttendanceStatus) => {
    const id = await addRecord(course.id, status)
    navigator.vibrate?.(12)
    toast({
      message: `${STATUS_META[status].label} marked for ${course.name}`,
      actionLabel: 'Undo',
      onAction: () => db.attendanceRecords.delete(id),
    })
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = (courses ?? []).filter(
      (c) => !q || c.name.toLowerCase().includes(q) || (c.code ?? '').toLowerCase().includes(q),
    )
    if (sort === 'lowest') {
      return [...list].sort((a, b) => {
        // courses without classes go last
        if (a.stats.totalClasses === 0 || b.stats.totalClasses === 0) return b.stats.totalClasses - a.stats.totalClasses
        return a.stats.attendancePercent - b.stats.attendancePercent
      })
    }
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
    return [...list].sort((a, b) => b.id - a.id)
  }, [courses, query, sort])

  const timeline = useMemo(() => {
    if (!todaySlots || !courses) return []
    const byId = new Map(courses.map((c) => [c.id, c]))
    const sorted = [...todaySlots].filter((s) => byId.has(s.courseId)).sort((a, b) => minutesOf(a.start) - minutesOf(b.start))
    const seen = new Map<number, number>()
    return sorted.map((slot) => {
      const course = byId.get(slot.courseId)!
      const n = seen.get(slot.courseId) ?? 0
      seen.set(slot.courseId, n + 1)
      return { slot, course, record: course.todayRecords[n] }
    })
  }, [todaySlots, courses])

  const firstName = profile?.name?.trim().split(/\s+/)[0]
  const loading = courses === undefined

  return (
    <div className="min-h-dvh pb-nav">
      <PageHeader
        eyebrow={`${formatDate(today, { weekday: 'short', day: 'numeric', month: 'short' })} · ${greeting(now)}`}
        title={firstName ? `Hi, ${firstName}` : 'Hi there'}
        right={
          <button onClick={() => navigate('/settings')} aria-label="Profile and settings" className="pressable rounded-full">
            <Avatar name={profile?.name} photo={profile?.photoDataUrl} size={44} />
          </button>
        }
      />

      <main className="mx-auto max-w-lg px-5">
        {/* ---------- First run ---------- */}
        {!loading && courses.length === 0 ? (
          <div className="hero-gradient rise mt-2 rounded-[28px] p-6">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-black/10">
              <Icon name="cap" size={24} strokeWidth={2.2} />
            </div>
            <p className="text-[26px] font-extrabold leading-tight tracking-tight">Let's set up your semester</p>
            <p className="mt-2 text-[14px] leading-relaxed opacity-75">
              Add your courses, mark each class, and always know how many you can skip.
            </p>
            <button
              onClick={() => setAddCourse(true)}
              className="pressable mt-6 flex h-12 items-center gap-2 rounded-2xl bg-[#111214] px-5 text-sm font-bold text-white"
            >
              <Icon name="plus" size={18} strokeWidth={2.6} />
              Add your first course
            </button>
          </div>
        ) : null}

        {/* ---------- Next exam ---------- */}
        {nextExam && daysBetween(today, nextExam.date) <= 21 && (
          <button
            onClick={() => navigate('/schedule?tab=exams')}
            className="card rise pressable mt-3 flex w-full items-center gap-4 p-4 text-left"
          >
            <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-st-absent/12 text-st-absent">
              <span className="num text-xl font-extrabold leading-none">{daysBetween(today, nextExam.date)}</span>
              <span className="text-[10px] font-bold uppercase">{daysBetween(today, nextExam.date) === 1 ? 'day' : 'days'}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-ink-3">
                {daysBetween(today, nextExam.date) === 0 ? 'Exam today' : 'Next exam'}
              </p>
              <p className="truncate text-[15px] font-bold">{nextExam.title}</p>
              <p className="truncate text-[12.5px] text-ink-2">
                {formatDate(nextExam.date, { weekday: 'short', day: 'numeric', month: 'short' })}
                {nextExam.time && ` · ${formatTime(nextExam.time)}`}
                {nextExam.room && ` · ${nextExam.room}`}
              </p>
            </div>
            <Icon name="chevron-right" size={20} className="text-ink-3" />
          </button>
        )}

        {/* ---------- Today's classes ---------- */}
        {!loading && courses.length > 0 && (
          <>
            <SectionTitle
              action={
                timeline.length > 0 && (
                  <span className="text-[13px] font-medium text-ink-3">
                    {timeline.filter((t) => t.record).length}/{timeline.length} marked
                  </span>
                )
              }
            >
              Today
            </SectionTitle>
            {timeline.length > 0 ? (
              <div>
                {timeline.map(({ slot, course, record }) => (
                  <TimelineRow
                    key={slot.id}
                    slot={slot}
                    course={course}
                    status={record?.status}
                    nowMin={now.getHours() * 60 + now.getMinutes()}
                    onOpen={() => navigate(`/course/${course.id}`)}
                    onMark={(s) => quickMark(course, s)}
                    onMore={() => setMarkFor({ courseId: course.id })}
                  />
                ))}
              </div>
            ) : (
              <button
                onClick={() => navigate('/schedule')}
                className="card pressable flex w-full items-center gap-3.5 p-4 text-left"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent/20 text-accent-text">
                  <Icon name={slotCount ? 'sun' : 'clock'} size={21} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[14.5px] font-bold">{slotCount ? 'No classes today' : 'Add your timetable'}</p>
                  <p className="text-[12.5px] text-ink-2">
                    {slotCount ? 'Enjoy the break — or use the course cards below.' : "Then today's classes show up here for one-tap marking."}
                  </p>
                </div>
                <Icon name="chevron-right" size={20} className="text-ink-3" />
              </button>
            )}
          </>
        )}

        {/* ---------- Courses ---------- */}
        {!loading && courses.length > 0 && (
          <>
            <SectionTitle
              action={
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const next = SORT_NEXT[sort]
                      setSort(next)
                      writePref('courseSort', next)
                    }}
                    className="pressable flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-[12.5px] font-semibold text-ink-2"
                  >
                    <Icon name="sort" size={15} />
                    {SORT_LABEL[sort]}
                  </button>
                  <IconButton
                    icon={showSearch ? 'x' : 'search'}
                    label={showSearch ? 'Close search' : 'Search courses'}
                    active={showSearch}
                    className="!h-9 !w-9"
                    onClick={() => {
                      setShowSearch((s) => !s)
                      setQuery('')
                    }}
                  />
                </div>
              }
            >
              Courses <span className="text-ink-3">{courses.length}</span>
            </SectionTitle>

            {showSearch && (
              <div className="relative mb-3">
                <Icon name="search" size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-ink-3" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by name or code"
                  className="field !rounded-2xl !pl-11"
                  enterKeyHint="search"
                />
              </div>
            )}

            <div className="flex flex-col gap-3">
              {visible.map((course) => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onOpen={() => navigate(`/course/${course.id}`)}
                  onQuickMark={(s) => quickMark(course, s)}
                />
              ))}
              {visible.length === 0 && (
                <EmptyState icon="search" title="No matches" text={`Nothing found for "${query}".`} />
              )}
            </div>

            <button
              onClick={() => setAddCourse(true)}
              className="pressable mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-line text-sm font-semibold text-ink-2"
            >
              <Icon name="plus" size={18} />
              Add course
            </button>
          </>
        )}

        {loading && (
          <div className="mt-4 flex flex-col gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="card h-[140px] animate-pulse" />
            ))}
          </div>
        )}

        {!loading && courses.length === 0 && (
          <div className="mt-6 grid grid-cols-1 gap-3">
            <Tip icon="check" title="One tap per class" text="Mark Present or Absent straight from Home." />
            <Tip icon="target" title="Know your margin" text="See how many classes you can skip and still stay above your target." />
            <Tip icon="shield" title="Private by design" text="Everything stays on this phone. Back it up from Settings." />
            <PrimaryButton onClick={() => setAddCourse(true)} className="mt-2">
              <Icon name="plus" size={18} />
              Add a course
            </PrimaryButton>
          </div>
        )}
      </main>

      {addCourse && <CourseFormSheet onClose={() => setAddCourse(false)} />}
      {markFor && <MarkAttendanceSheet courseId={markFor.courseId} status={markFor.status} onClose={() => setMarkFor(null)} />}
    </div>
  )
}

function Tip({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="card flex items-start gap-3.5 p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-accent-text">
        <Icon name={icon} size={19} />
      </div>
      <div>
        <p className="text-[14.5px] font-bold">{title}</p>
        <p className="mt-0.5 text-[13px] leading-relaxed text-ink-2">{text}</p>
      </div>
    </div>
  )
}

function TimelineRow({
  slot,
  course,
  status,
  nowMin,
  onOpen,
  onMark,
  onMore,
}: {
  slot: ClassSlot
  course: CourseWithStats
  status?: AttendanceStatus
  nowMin: number
  onOpen: () => void
  onMark: (s: AttendanceStatus) => void
  onMore: () => void
}) {
  const live = nowMin >= minutesOf(slot.start) && nowMin < minutesOf(slot.end)
  const color = courseColor(course.color, course.id)
  const [time, meridiem] = formatTime(slot.start).split(' ')

  return (
    <div className="flex gap-2.5">
      <div className="w-11 shrink-0 pt-3.5 text-right">
        <p className="num text-[13px] font-bold leading-none">{time}</p>
        <p className="mt-1 text-[10.5px] font-semibold text-ink-3">{meridiem}</p>
      </div>
      {/* rail + dot */}
      <div className="relative flex w-3 shrink-0 justify-center">
        <span className="absolute inset-y-0 w-px bg-line" />
        <span
          className="relative mt-4 h-3 w-3 rounded-full border-2 border-bg"
          style={{ background: live ? 'var(--c-accent)' : status ? STATUS_META[status].color : 'var(--c-surface-3)' }}
        />
      </div>
      <div
        className={`mb-2.5 min-w-0 flex-1 rounded-3xl border p-3.5 ${live ? 'border-transparent' : 'border-line bg-surface'}`}
        style={live ? { background: color, color: '#111214' } : undefined}
      >
        <button onClick={onOpen} className="block w-full text-left">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: live ? '#111214' : color }} />
            <p className="min-w-0 flex-1 truncate text-[14.5px] font-bold">{course.name}</p>
            {live && <span className="shrink-0 rounded-full bg-black/10 px-2 py-0.5 text-[10.5px] font-bold">NOW</span>}
          </div>
          <p className={`mt-0.5 truncate pl-4 text-[12px] ${live ? 'opacity-70' : 'text-ink-3'}`}>
            {formatTime(slot.start)} – {formatTime(slot.end)}
            {slot.room && ` · ${slot.room}`}
          </p>
        </button>
        <div className="mt-3 flex items-center gap-1.5">
          {status ? (
            <span
              className={`inline-flex h-9 flex-1 items-center gap-1.5 rounded-full border px-3 text-[12.5px] font-bold ${STATUS_META[status].soft} ${STATUS_META[status].text} ${live ? '!bg-white/70' : ''}`}
            >
              <Icon name="check" size={14} strokeWidth={3} />
              Marked {STATUS_META[status].label.toLowerCase()}
            </span>
          ) : (
            <>
              <button
                onClick={() => onMark('Present')}
                className={`pressable flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-full text-[13px] font-bold ${
                  live ? 'bg-[#111214] text-white' : 'bg-accent text-on-accent'
                }`}
              >
                <Icon name="check" size={15} strokeWidth={3} />
                Present
              </button>
              <button
                onClick={() => onMark('Absent')}
                className={`pressable flex h-9 min-w-0 flex-1 items-center justify-center gap-1 rounded-full text-[13px] font-bold ${
                  live ? 'bg-black/10' : 'bg-surface-2 text-st-absent'
                }`}
              >
                <Icon name="x" size={15} strokeWidth={3} />
                Absent
              </button>
            </>
          )}
          <button
            onClick={onMore}
            aria-label={`More options for ${course.name}`}
            className={`pressable flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${live ? 'bg-black/10' : 'bg-surface-2 text-ink-2'}`}
          >
            <Icon name="more" size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
