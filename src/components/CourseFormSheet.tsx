import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { Course } from '../types/attendance'
import { COURSE_COLORS } from '../utils/status'
import { getDefaultTarget } from '../utils/prefs'
import { clampTarget } from '../utils/attendanceCalc'
import CourseIcon from '../utils/courseIcon'
import Sheet from './Sheet'
import Icon from './Icon'
import { Field, PrimaryButton, Stepper } from './ui'

interface CourseFormSheetProps {
  course?: Course // edit mode when given
  onClose: () => void
  onSaved?: (id: number) => void
}

function CourseFormSheet({ course, onClose, onSaved }: CourseFormSheetProps) {
  const editing = !!course?.id
  const [name, setName] = useState(course?.name ?? '')
  const [code, setCode] = useState(course?.code ?? '')
  const [target, setTarget] = useState(course ? clampTarget(course.attendanceCriteria) : getDefaultTarget())
  const [color, setColor] = useState<number | null>(course?.color ?? null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    const trimmed = name.trim()
    if (!trimmed || saving) return
    setSaving(true)
    try {
      const dupe = await db.courses
        .filter((c) => c.id !== course?.id && c.name.trim().toLowerCase() === trimmed.toLowerCase())
        .first()
      if (dupe) {
        setError('You already have a course with this name.')
        return
      }
      const data = {
        name: trimmed,
        code: code.trim() || undefined,
        attendanceCriteria: target,
      }
      let id: number
      if (editing) {
        id = course!.id!
        await db.courses.update(id, { ...data, color: color ?? course!.color })
      } else {
        const count = await db.courses.count()
        id = await db.courses.add({
          ...data,
          semesterId: 1,
          color: color ?? count % COURSE_COLORS.length,
          createdAt: new Date().toISOString(),
        })
      }
      onSaved?.(id)
      onClose()
    } finally {
      setSaving(false)
    }
  }

  const nextColor = useLiveQuery(() => db.courses.count(), []) ?? 0
  const effectiveColor = (color ?? course?.color ?? nextColor) % COURSE_COLORS.length

  return (
    <Sheet
      title={editing ? 'Edit course' : 'New course'}
      onClose={onClose}
      footer={
        <PrimaryButton onClick={handleSave} disabled={!name.trim() || saving}>
          <Icon name="check" size={18} />
          {editing ? 'Save changes' : 'Create course'}
        </PrimaryButton>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSave()
        }}
      >
        <Field label="Course name" hint={`${name.length}/80`} htmlFor="course-name">
          <div className="flex gap-2.5">
            <div
              className="flex h-[50px] w-[50px] shrink-0 items-center justify-center self-start rounded-2xl text-[#111214] transition-colors"
              style={{ background: COURSE_COLORS[effectiveColor] }}
            >
              <CourseIcon name={name || 'course'} code={code} />
            </div>
            <textarea
              id="course-name"
              rows={1}
              value={name}
              onChange={(e) => {
                // names are single-line: drop any pasted line breaks
                setName(e.target.value.replace(/\s*\n\s*/g, ' ').slice(0, 80))
                setError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleSave()
                }
              }}
              placeholder="e.g. Operating Systems"
              className="field auto-grow resize-none leading-snug"
              enterKeyHint="done"
              autoComplete="off"
            />
          </div>
          {error && <p className="mt-1.5 px-1 text-[13px] font-medium text-st-absent">{error}</p>}
        </Field>

        <Field label="Course code" hint="Optional" htmlFor="course-code">
          <input
            id="course-code"
            value={code}
            onChange={(e) => setCode(e.target.value.slice(0, 20))}
            placeholder="e.g. CS301"
            className="field uppercase placeholder:normal-case"
            enterKeyHint="done"
            autoComplete="off"
          />
        </Field>

        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2 py-1.5 pr-1.5 pl-4">
          <div className="min-w-0">
            <p className="text-[14px] font-semibold">Attendance target</p>
            <p className="text-[12px] text-ink-3">Minimum required</p>
          </div>
          <Stepper value={target} onChange={setTarget} min={50} max={95} step={5} suffix="%" />
        </div>

        <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">Colour</p>
        <div className="flex justify-between gap-1.5 px-0.5">
          {COURSE_COLORS.map((c, i) => {
            const selected = effectiveColor === i
            return (
              <button
                type="button"
                key={c}
                aria-label={`Colour ${i + 1}`}
                aria-pressed={selected}
                onClick={() => setColor(i)}
                className={`pressable flex h-9 w-9 items-center justify-center rounded-full text-[#111214] ${
                  selected ? 'ring-2 ring-ink ring-offset-2 ring-offset-surface' : ''
                }`}
                style={{ background: c }}
              >
                {selected && <Icon name="check" size={16} strokeWidth={3} />}
              </button>
            )
          })}
        </div>
        <button type="submit" className="hidden" />
      </form>
    </Sheet>
  )
}

export default CourseFormSheet
