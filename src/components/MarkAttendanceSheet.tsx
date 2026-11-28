import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { AttendanceRecord, AttendanceStatus } from '../types/attendance'
import { addRecord } from '../utils/actions'
import { relativeDayLabel, todayISO } from '../utils/date'
import { STATUS_META, courseColor } from '../utils/status'
import { useToast } from '../context/toast'
import CourseIcon from '../utils/courseIcon'
import Sheet from './Sheet'
import StatusPicker from './StatusPicker'
import WeekStrip from './WeekStrip'
import Icon from './Icon'
import { PrimaryButton } from './ui'

interface MarkAttendanceSheetProps {
  courseId?: number
  date?: string
  status?: AttendanceStatus
  onClose: () => void
}

function MarkAttendanceSheet({ courseId: presetCourse, date: presetDate, status: presetStatus, onClose }: MarkAttendanceSheetProps) {
  const toast = useToast()
  const courses = useLiveQuery(() => db.courses.toArray(), [])
  const [courseId, setCourseId] = useState<number | undefined>(presetCourse)
  const [date, setDate] = useState(presetDate ?? todayISO())
  const [status, setStatus] = useState<AttendanceStatus | ''>(presetStatus ?? '')
  const [note, setNote] = useState('')
  const [proxyBy, setProxyBy] = useState('')
  const [saving, setSaving] = useState(false)

  const records = useLiveQuery(
    (): Promise<AttendanceRecord[]> =>
      courseId ? db.attendanceRecords.where('courseId').equals(courseId).toArray() : Promise.resolve([]),
    [courseId],
  )

  const marks = useMemo(() => {
    const m = new Map<string, AttendanceStatus[]>()
    for (const r of records ?? []) {
      const list = m.get(r.date)
      if (list) list.push(r.status)
      else m.set(r.date, [r.status])
    }
    return m
  }, [records])

  const course = courses?.find((c) => c.id === courseId)
  const existing = marks.get(date) ?? []

  const save = async () => {
    if (!courseId || !status || saving) return
    setSaving(true)
    const id = await addRecord(courseId, status, date, note, proxyBy)
    toast({
      message: `${STATUS_META[status].label} · ${course?.name ?? 'Course'} · ${relativeDayLabel(date)}`,
      actionLabel: 'Undo',
      onAction: () => db.attendanceRecords.delete(id),
    })
    onClose()
  }

  return (
    <Sheet
      title="Mark attendance"
      subtitle={course ? course.name : 'Pick a course, day and status'}
      onClose={onClose}
      tall={!presetCourse}
      footer={
        <PrimaryButton onClick={save} disabled={!courseId || !status || saving}>
          <Icon name="check" size={18} />
          {status ? `Save as ${STATUS_META[status].label}` : 'Choose a status'}
        </PrimaryButton>
      }
    >
      {!presetCourse && (
        <>
          <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">Course</p>
          {courses && courses.length === 0 && <p className="mb-4 px-1 text-sm text-ink-3">Add a course first.</p>}
          <div className="mb-5 grid grid-cols-1 gap-2">
            {courses?.map((c) => (
              <button
                key={c.id}
                onClick={() => setCourseId(c.id)}
                className={`pressable flex items-center gap-3 rounded-2xl border p-2.5 text-left ${
                  courseId === c.id ? 'border-ink bg-surface-2' : 'border-line'
                }`}
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#111214]"
                  style={{ background: courseColor(c.color, c.id) }}
                >
                  <CourseIcon name={c.name} code={c.code} size={18} />
                </span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{c.name}</span>
                {courseId === c.id && <Icon name="check" size={18} className="text-accent-text" />}
              </button>
            ))}
          </div>
        </>
      )}

      <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">Day</p>
      <WeekStrip value={date} onChange={setDate} marks={marks} />
      {existing.length > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-1.5 px-1 text-[12.5px] text-ink-2">
          <Icon name="info" size={14} />
          Already marked:
          {existing.map((s, i) => (
            <span key={i} className={`font-semibold ${STATUS_META[s].text}`}>
              {STATUS_META[s].label}
              {i < existing.length - 1 ? ',' : ''}
            </span>
          ))}
          <span className="text-ink-3">— saving adds another class.</span>
        </p>
      )}

      <p className="mt-5 mb-2 px-1 text-[13px] font-semibold text-ink-2">Status</p>
      <StatusPicker value={status} onChange={setStatus} />

      {status === 'Proxy' && (
        <input
          value={proxyBy}
          onChange={(e) => setProxyBy(e.target.value.slice(0, 40))}
          placeholder="Proxy given by (optional)"
          className="field mt-3"
        />
      )}

      <input
        value={note}
        onChange={(e) => setNote(e.target.value.slice(0, 120))}
        placeholder="Add a note (optional)"
        className="field mt-3"
        enterKeyHint="done"
      />
    </Sheet>
  )
}

export default MarkAttendanceSheet
