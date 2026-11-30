import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { Exam } from '../types/attendance'
import { todayISO } from '../utils/date'
import Sheet from './Sheet'
import CourseSelect from './CourseSelect'
import ConfirmDialog from './ConfirmDialog'
import Icon from './Icon'
import { Field, GhostButton, PrimaryButton } from './ui'

const EXAM_TYPES = ['Mid-sem', 'End-sem', 'Quiz', 'Practical']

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
  const [moreOpen, setMoreOpen] = useState(!!(exam?.room || exam?.note))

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
        <Field label="Course" htmlFor="exam-course">
          <CourseSelect id="exam-course" courses={courses ?? []} value={courseId} onChange={setCourseId} noneLabel="Other / general" />
        </Field>

        <Field label="Title" htmlFor="exam-title" hint={course ? 'Leave empty to use the course name' : undefined}>
          <input
            id="exam-title"
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 60))}
            placeholder={course ? course.name : 'e.g. Physics mid-sem'}
            className="field"
            autoComplete="off"
          />
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {EXAM_TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setTitle(course ? `${course.name} – ${t}` : t)}
                className="pressable min-h-8 min-w-0 truncate rounded-full bg-surface-2 px-2 text-[12px] font-semibold text-ink-2"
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

        {!moreOpen ? (
          <button onClick={() => setMoreOpen(true)} className="flex items-center gap-1.5 px-1 text-[13px] font-semibold text-ink-2">
            <Icon name="plus" size={15} /> Add venue & syllabus
          </button>
        ) : (
          <>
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
            rows={2}
            className="field resize-none"
          />
        </Field>
          </>
        )}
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
