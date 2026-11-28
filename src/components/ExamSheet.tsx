import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { Exam } from '../types/attendance'
import { todayISO } from '../utils/date'
import { courseColor } from '../utils/status'
import Sheet from './Sheet'
import ConfirmDialog from './ConfirmDialog'
import Icon from './Icon'
import { Field, GhostButton, PrimaryButton } from './ui'

const EXAM_TYPES = ['Mid-sem', 'End-sem', 'Quiz', 'Practical', 'Viva', 'Assignment']

interface ExamSheetProps {
  exam?: Exam
  onClose: () => void
}

function ExamSheet({ exam, onClose }: ExamSheetProps) {
  const editing = !!exam?.id
  const courses = useLiveQuery(() => db.courses.toArray(), [])
  const [courseId, setCourseId] = useState<number | undefined>(exam?.courseId)
  const [title, setTitle] = useState(exam?.title ?? '')
  const [date, setDate] = useState(exam?.date ?? todayISO())
  const [time, setTime] = useState(exam?.time ?? '')
  const [room, setRoom] = useState(exam?.room ?? '')
  const [note, setNote] = useState(exam?.note ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const course = courses?.find((c) => c.id === courseId)
  const finalTitle = title.trim() || course?.name || ''
  const canSave = !!finalTitle && !!date

  const save = async () => {
    if (!canSave) return
    const data: Exam = {
      courseId,
      title: finalTitle,
      date,
      time: time || undefined,
      room: room.trim() || undefined,
      note: note.trim() || undefined,
    }
    if (editing) await db.exams.put({ ...data, id: exam!.id })
    else await db.exams.add(data)
    onClose()
  }

  return (
    <>
      <Sheet
        title={editing ? 'Edit exam' : 'Add exam'}
        subtitle="Shows up on Home with a countdown."
        onClose={onClose}
        footer={
          <div className="flex gap-2">
            {editing && (
              <GhostButton danger onClick={() => setConfirmDelete(true)} className="w-14 shrink-0 px-0">
                <Icon name="trash" size={18} />
              </GhostButton>
            )}
            <PrimaryButton onClick={save} disabled={!canSave}>
              <Icon name="check" size={18} />
              {editing ? 'Save exam' : 'Add exam'}
            </PrimaryButton>
          </div>
        }
      >
        <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">Course</p>
        <div className="no-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1">
          <button
            onClick={() => setCourseId(undefined)}
            className={`pressable flex h-11 shrink-0 items-center rounded-2xl border px-3.5 text-[13px] font-semibold ${
              courseId === undefined ? 'border-transparent bg-ink text-bg' : 'border-line bg-surface-2'
            }`}
          >
            Other
          </button>
          {courses?.map((c) => (
            <button
              key={c.id}
              onClick={() => setCourseId(c.id)}
              className={`pressable flex h-11 shrink-0 items-center gap-2 rounded-2xl border pr-3.5 pl-1.5 text-[13px] font-semibold ${
                courseId === c.id ? 'border-transparent bg-ink text-bg' : 'border-line bg-surface-2'
              }`}
            >
              <span className="h-8 w-8 rounded-xl" style={{ background: courseColor(c.color, c.id) }} />
              <span className="max-w-[10rem] truncate">{c.name}</span>
            </button>
          ))}
        </div>

        <Field label="Title" htmlFor="exam-title" hint={course ? 'Leave empty to use the course name' : undefined}>
          <input
            id="exam-title"
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 60))}
            placeholder={course ? course.name : 'e.g. Physics mid-sem'}
            className="field"
            autoComplete="off"
          />
          <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto">
            {EXAM_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setTitle(course ? `${course.name} – ${t}` : t)}
                className="pressable h-8 shrink-0 rounded-full bg-surface-2 px-3 text-[12px] font-semibold text-ink-2"
              >
                {t}
              </button>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Date" htmlFor="exam-date">
            <input id="exam-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="field" />
          </Field>
          <Field label="Time" hint="Optional" htmlFor="exam-time">
            <input id="exam-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="field" />
          </Field>
        </div>

        <Field label="Venue" hint="Optional" htmlFor="exam-room">
          <input
            id="exam-room"
            value={room}
            onChange={(e) => setRoom(e.target.value.slice(0, 40))}
            placeholder="e.g. Exam hall B, seat 42"
            className="field"
            autoComplete="off"
          />
        </Field>

        <Field label="Syllabus / notes" hint="Optional" htmlFor="exam-note">
          <textarea
            id="exam-note"
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 300))}
            placeholder="Units 1–3, bring calculator…"
            rows={3}
            className="field resize-none"
          />
        </Field>
      </Sheet>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this exam?"
          message="It will be removed from your exam list."
          onConfirm={async () => {
            await db.exams.delete(exam!.id!)
            setConfirmDelete(false)
            onClose()
          }}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  )
}

export default ExamSheet
