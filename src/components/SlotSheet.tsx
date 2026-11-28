import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { ClassSlot } from '../types/attendance'
import { WEEK_ORDER, WEEKDAYS_SHORT, minutesOf } from '../utils/date'
import { courseColor } from '../utils/status'
import { useToast } from '../context/toast'
import Sheet from './Sheet'
import ConfirmDialog from './ConfirmDialog'
import Icon from './Icon'
import { Field, GhostButton, PrimaryButton } from './ui'

interface SlotSheetProps {
  slot?: ClassSlot
  defaultDay?: number
  defaultCourseId?: number
  onClose: () => void
}

function addMinutes(hhmm: string, mins: number) {
  const total = Math.min(23 * 60 + 59, minutesOf(hhmm) + mins)
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`
}

function SlotSheet({ slot, defaultDay, defaultCourseId, onClose }: SlotSheetProps) {
  const toast = useToast()
  const editing = !!slot?.id
  const courses = useLiveQuery(() => db.courses.toArray(), [])
  const [courseId, setCourseId] = useState<number | undefined>(slot?.courseId ?? defaultCourseId)
  const [days, setDays] = useState<number[]>(slot ? [slot.day] : [defaultDay ?? new Date().getDay()])
  const [start, setStart] = useState(slot?.start ?? '09:00')
  const [end, setEnd] = useState(slot?.end ?? '10:00')
  const [room, setRoom] = useState(slot?.room ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const timeError = start && end && minutesOf(end) <= minutesOf(start) ? 'End time must be after the start time.' : ''
  const canSave = !!courseId && days.length > 0 && !!start && !!end && !timeError

  const toggleDay = (d: number) => {
    if (editing) {
      setDays([d])
      return
    }
    setDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]))
  }

  const save = async () => {
    if (!canSave) return
    const base = { courseId: courseId!, start, end, room: room.trim() || undefined }
    if (editing) {
      await db.slots.update(slot!.id!, { ...base, day: days[0] })
    } else {
      await db.slots.bulkAdd(days.map((day) => ({ ...base, day })))
      toast({ message: days.length > 1 ? `Added to ${days.length} days` : 'Class added to timetable' })
    }
    onClose()
  }

  const remove = async () => {
    await db.slots.delete(slot!.id!)
    setConfirmDelete(false)
    onClose()
  }

  return (
    <>
      <Sheet
        title={editing ? 'Edit class' : 'Add to timetable'}
        subtitle={editing ? undefined : 'Pick one or more days – it repeats every week.'}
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
              {editing ? 'Save class' : 'Add class'}
            </PrimaryButton>
          </div>
        }
      >
        <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">Course</p>
        {courses && courses.length === 0 ? (
          <p className="mb-5 rounded-2xl bg-surface-2 p-4 text-sm text-ink-2">Add a course first, then build your timetable.</p>
        ) : (
          <div className="no-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5 pb-1">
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
        )}

        <p className="mb-2 px-1 text-[13px] font-semibold text-ink-2">{editing ? 'Day' : 'Days'}</p>
        <div className="mb-5 grid grid-cols-7 gap-1.5">
          {WEEK_ORDER.map((d) => (
            <button
              key={d}
              onClick={() => toggleDay(d)}
              aria-pressed={days.includes(d)}
              className={`pressable h-11 rounded-xl text-[12.5px] font-bold ${
                days.includes(d) ? 'bg-accent text-on-accent' : 'bg-surface-2 text-ink-2'
              }`}
            >
              {WEEKDAYS_SHORT[d]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts" htmlFor="slot-start">
            <input
              id="slot-start"
              type="time"
              value={start}
              onChange={(e) => {
                const v = e.target.value
                // keep the same duration when moving the start time
                if (v && start && end) setEnd(addMinutes(v, Math.max(30, minutesOf(end) - minutesOf(start))))
                setStart(v)
              }}
              className="field"
            />
          </Field>
          <Field label="Ends" htmlFor="slot-end">
            <input id="slot-end" type="time" value={end} onChange={(e) => setEnd(e.target.value)} className="field" />
          </Field>
        </div>
        {timeError && <p className="-mt-2 mb-3 px-1 text-[13px] font-medium text-st-absent">{timeError}</p>}

        <Field label="Room / lab" hint="Optional" htmlFor="slot-room">
          <input
            id="slot-room"
            value={room}
            onChange={(e) => setRoom(e.target.value.slice(0, 30))}
            placeholder="e.g. LT-2, Lab 4"
            className="field"
            autoComplete="off"
          />
        </Field>
      </Sheet>

      {confirmDelete && (
        <ConfirmDialog
          title="Remove this class?"
          message="It will be removed from your weekly timetable. Attendance you've already marked stays."
          confirmLabel="Remove"
          onConfirm={remove}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  )
}

export default SlotSheet
