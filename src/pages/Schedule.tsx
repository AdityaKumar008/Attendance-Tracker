import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { ClassSlot, Exam } from '../types/attendance'
import { daysBetween, formatDate, formatTime, minutesOf, WEEK_ORDER, WEEKDAYS_LONG, WEEKDAYS_SHORT } from '../utils/date'
import { courseColor } from '../utils/status'
import { useNow } from '../hooks/useNow'
import { toISODate } from '../utils/date'
import CourseIcon from '../utils/courseIcon'
import PageHeader from '../components/PageHeader'
import SlotSheet from '../components/SlotSheet'
import ExamSheet from '../components/ExamSheet'
import AttachmentCard from '../components/AttachmentCard'
import Icon from '../components/Icon'
import { EmptyState, Segmented, SectionTitle } from '../components/ui'

type Tab = 'week' | 'exams'

function Schedule() {
  const [params, setParams] = useSearchParams()
  const tab: Tab = params.get('tab') === 'exams' ? 'exams' : 'week'
  const now = useNow()

  return (
    <div className="min-h-dvh pb-nav">
      <PageHeader
        eyebrow={tab === 'week' ? 'Weekly timetable' : 'Exams & tests'}
        title="Schedule"
      />
      <main className="mx-auto max-w-lg px-5">
        <Segmented
          value={tab}
          onChange={(t) => setParams(t === 'week' ? {} : { tab: t }, { replace: true })}
          options={[
            { value: 'week', label: <><Icon name="clock" size={16} /> Classes</> },
            { value: 'exams', label: <><Icon name="target" size={16} /> Exams</> },
          ]}
        />
        {tab === 'week' ? <WeekView now={now} /> : <ExamsView now={now} />}
      </main>
    </div>
  )
}

function WeekView({ now }: { now: Date }) {
  const navigate = useNavigate()
  const todayDay = now.getDay()
  const [day, setDay] = useState(todayDay)
  const [sheet, setSheet] = useState<{ slot?: ClassSlot } | null>(null)
  const slots = useLiveQuery(() => db.slots.toArray(), [])
  const courses = useLiveQuery(() => db.courses.toArray(), [])

  const byCourse = useMemo(() => new Map((courses ?? []).map((c) => [c.id!, c])), [courses])
  const countByDay = useMemo(() => {
    const m = new Map<number, number>()
    for (const s of slots ?? []) if (byCourse.has(s.courseId)) m.set(s.day, (m.get(s.day) ?? 0) + 1)
    return m
  }, [slots, byCourse])

  const daySlots = (slots ?? [])
    .filter((s) => s.day === day && byCourse.has(s.courseId))
    .sort((a, b) => minutesOf(a.start) - minutesOf(b.start))

  const totalMinutes = daySlots.reduce((n, s) => n + Math.max(0, minutesOf(s.end) - minutesOf(s.start)), 0)
  const nowMin = now.getHours() * 60 + now.getMinutes()

  return (
    <>
      <div className="mt-4 grid grid-cols-7 gap-1.5">
        {WEEK_ORDER.map((d) => {
          const active = d === day
          const count = countByDay.get(d) ?? 0
          return (
            <button
              key={d}
              onClick={() => setDay(d)}
              className={`pressable flex flex-col items-center rounded-2xl border py-2.5 ${
                active ? 'border-transparent bg-ink text-bg' : 'border-line bg-surface'
              }`}
            >
              <span className={`text-[11.5px] font-bold ${active ? '' : d === todayDay ? 'text-accent-text' : 'text-ink-2'}`}>
                {WEEKDAYS_SHORT[d]}
              </span>
              <span className={`num mt-1 text-[15px] font-extrabold ${active ? '' : count ? '' : 'text-ink-3'}`}>{count || '·'}</span>
            </button>
          )
        })}
      </div>

      <SectionTitle
        action={
          daySlots.length > 0 && (
            <span className="text-[13px] font-medium text-ink-3">
              {daySlots.length} {daySlots.length === 1 ? 'class' : 'classes'} · {Math.floor(totalMinutes / 60)}h
              {totalMinutes % 60 ? ` ${totalMinutes % 60}m` : ''}
            </span>
          )
        }
      >
        {day === todayDay ? 'Today' : WEEKDAYS_LONG[day]}
      </SectionTitle>

      {courses && courses.length === 0 ? (
        <EmptyState
          icon="cap"
          title="Add a course first"
          text="Your timetable is built from your courses."
          action={
            <button onClick={() => navigate('/')} className="pressable h-11 rounded-2xl bg-accent px-5 text-sm font-bold text-on-accent">
              Go to Home
            </button>
          }
        />
      ) : daySlots.length === 0 ? (
        <EmptyState
          icon="sun"
          title={`Nothing on ${WEEKDAYS_LONG[day]}`}
          text="Add the classes you have on this day — they'll repeat every week."
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {daySlots.map((s) => {
            const c = byCourse.get(s.courseId)!
            const live = day === todayDay && nowMin >= minutesOf(s.start) && nowMin < minutesOf(s.end)
            const done = day === todayDay && nowMin >= minutesOf(s.end)
            return (
              <button
                key={s.id}
                onClick={() => setSheet({ slot: s })}
                className={`card rise pressable flex items-center gap-3.5 p-3.5 text-left ${done ? 'opacity-55' : ''}`}
              >
                <div className="w-14 shrink-0 text-center">
                  <p className="num text-[15px] font-extrabold leading-tight">{formatTime(s.start).split(' ')[0]}</p>
                  <p className="text-[11px] font-semibold text-ink-3">{formatTime(s.start).split(' ')[1]}</p>
                </div>
                <div className="h-11 w-1 shrink-0 rounded-full" style={{ background: courseColor(c.color, c.id) }} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold">{c.name}</p>
                  <p className="truncate text-[12.5px] text-ink-2">
                    {formatTime(s.start)} – {formatTime(s.end)}
                    {s.room && ` · ${s.room}`}
                  </p>
                </div>
                {live ? (
                  <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-[11px] font-extrabold text-on-accent">NOW</span>
                ) : (
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#111214]"
                    style={{ background: courseColor(c.color, c.id) }}
                  >
                    <CourseIcon name={c.name} code={c.code} size={17} />
                  </div>
                )}
              </button>
            )
          })}
        </div>
      )}

      {courses && courses.length > 0 && (
        <button
          onClick={() => setSheet({})}
          className="pressable mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-line text-sm font-semibold text-ink-2"
        >
          <Icon name="plus" size={18} />
          Add class on {WEEKDAYS_LONG[day]}
        </button>
      )}

      <SectionTitle>Timetable photo</SectionTitle>
      <AttachmentCard kind="timetable" title="Timetable photo / text" hint="Keep a photo of the official timetable handy" />

      {sheet && <SlotSheet slot={sheet.slot} defaultDay={day} onClose={() => setSheet(null)} />}
    </>
  )
}

function ExamsView({ now }: { now: Date }) {
  const today = toISODate(now)
  const exams = useLiveQuery(() => db.exams.orderBy('date').toArray(), [])
  const courses = useLiveQuery(() => db.courses.toArray(), [])
  const [sheet, setSheet] = useState<{ exam?: Exam } | null>(null)
  const [showPast, setShowPast] = useState(false)

  const byCourse = useMemo(() => new Map((courses ?? []).map((c) => [c.id!, c])), [courses])
  const upcoming = (exams ?? []).filter((e) => e.date >= today).sort(sortExam)
  const past = (exams ?? []).filter((e) => e.date < today).sort((a, b) => sortExam(b, a))

  return (
    <>
      <SectionTitle action={upcoming.length > 0 && <span className="text-[13px] font-medium text-ink-3">{upcoming.length} upcoming</span>}>
        Upcoming
      </SectionTitle>
      {exams && upcoming.length === 0 ? (
        <EmptyState icon="target" title="No upcoming exams" text="Add mid-sems, quizzes or practicals to get a countdown on Home." />
      ) : (
        <div className="flex flex-col gap-2.5">
          {upcoming.map((e, i) => (
            <ExamCard key={e.id} exam={e} first={i === 0} days={daysBetween(today, e.date)} color={e.courseId ? courseColor(byCourse.get(e.courseId)?.color, e.courseId) : undefined} onClick={() => setSheet({ exam: e })} />
          ))}
        </div>
      )}

      <button
        onClick={() => setSheet({})}
        className="pressable mt-3 flex h-14 w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-line text-sm font-semibold text-ink-2"
      >
        <Icon name="plus" size={18} />
        Add exam
      </button>

      {past.length > 0 && (
        <>
          <button onClick={() => setShowPast((s) => !s)} className="mt-6 flex w-full items-center justify-between px-1 py-2">
            <span className="text-[15px] font-bold text-ink-2">Past exams · {past.length}</span>
            <Icon name="chevron-down" size={18} className={`text-ink-3 transition-transform ${showPast ? 'rotate-180' : ''}`} />
          </button>
          {showPast && (
            <div className="flex flex-col gap-2">
              {past.map((e) => (
                <ExamCard key={e.id} exam={e} past days={daysBetween(today, e.date)} onClick={() => setSheet({ exam: e })} />
              ))}
            </div>
          )}
        </>
      )}

      <SectionTitle>Date sheet</SectionTitle>
      <AttachmentCard kind="examSchedule" title="Exam schedule photo / text" hint="Keep the official date sheet handy" />

      {sheet && <ExamSheet exam={sheet.exam} onClose={() => setSheet(null)} />}
    </>
  )
}

function sortExam(a: Exam, b: Exam) {
  if (a.date !== b.date) return a.date < b.date ? -1 : 1
  return (a.time ?? '99:99') < (b.time ?? '99:99') ? -1 : 1
}

function ExamCard({
  exam,
  days,
  first,
  past,
  color,
  onClick,
}: {
  exam: Exam
  days: number
  first?: boolean
  past?: boolean
  color?: string
  onClick: () => void
}) {
  const urgent = !past && days <= 3
  return (
    <button
      onClick={onClick}
      className={`rise pressable flex w-full items-center gap-4 rounded-3xl p-4 text-left ${
        first ? 'hero-gradient' : 'card'
      } ${past ? 'opacity-60' : ''}`}
    >
      <div
        className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl ${
          first ? 'bg-black/10' : urgent ? 'bg-st-absent/12 text-st-absent' : 'bg-surface-2'
        }`}
      >
        {past ? (
          <Icon name="check" size={22} />
        ) : (
          <>
            <span className="num text-[24px] font-extrabold leading-none">{days}</span>
            <span className="mt-0.5 text-[10px] font-bold uppercase">{days === 0 ? 'today' : days === 1 ? 'day' : 'days'}</span>
          </>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          {color && !first && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} />}
          <p className="truncate text-[15px] font-bold">{exam.title}</p>
        </div>
        <p className={`mt-0.5 truncate text-[12.5px] ${first ? 'opacity-70' : 'text-ink-2'}`}>
          {formatDate(exam.date, { weekday: 'short', day: 'numeric', month: 'short' })}
          {exam.time && ` · ${formatTime(exam.time)}`}
        </p>
        {(exam.room || exam.note) && (
          <p className={`mt-0.5 truncate text-[12px] ${first ? 'opacity-60' : 'text-ink-3'}`}>
            {exam.room}
            {exam.room && exam.note && ' · '}
            {exam.note}
          </p>
        )}
      </div>
    </button>
  )
}

export default Schedule
