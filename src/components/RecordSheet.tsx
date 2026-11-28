import { useState } from 'react'
import { db } from '../db/db'
import type { AttendanceRecord, AttendanceStatus } from '../types/attendance'
import { formatLongDate, todayISO } from '../utils/date'
import { useToast } from '../context/toast'
import Sheet from './Sheet'
import StatusPicker from './StatusPicker'
import ConfirmDialog from './ConfirmDialog'
import Icon from './Icon'
import { Field, GhostButton, PrimaryButton } from './ui'

interface RecordSheetProps {
  record: AttendanceRecord
  onClose: () => void
}

/** Edit or delete a single attendance entry. */
function RecordSheet({ record, onClose }: RecordSheetProps) {
  const toast = useToast()
  const [status, setStatus] = useState<AttendanceStatus>(record.status)
  const [date, setDate] = useState(record.date)
  const [note, setNote] = useState(record.note ?? '')
  const [proxyBy, setProxyBy] = useState(record.proxyBy ?? '')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const today = todayISO()

  const save = async () => {
    await db.attendanceRecords.update(record.id!, {
      status,
      date: date > today ? today : date,
      note: note.trim() || undefined,
      proxyBy: status === 'Proxy' ? proxyBy.trim() || undefined : undefined,
    })
    toast({ message: 'Entry updated' })
    onClose()
  }

  const remove = async () => {
    const copy = { ...record }
    await db.attendanceRecords.delete(record.id!)
    setConfirmDelete(false)
    onClose()
    toast({ message: 'Entry deleted', actionLabel: 'Undo', onAction: () => db.attendanceRecords.add(copy) })
  }

  return (
    <>
      <Sheet
        title="Edit entry"
        subtitle={formatLongDate(record.date)}
        onClose={onClose}
        footer={
          <div className="flex gap-2">
            <GhostButton danger onClick={() => setConfirmDelete(true)} className="w-14 shrink-0 px-0">
              <Icon name="trash" size={18} />
            </GhostButton>
            <PrimaryButton onClick={save} disabled={!date}>
              <Icon name="check" size={18} />
              Save
            </PrimaryButton>
          </div>
        }
      >
        <StatusPicker value={status} onChange={setStatus} />
        <div className="mt-5" />
        <Field label="Date" htmlFor="record-date">
          <input id="record-date" type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} className="field" />
        </Field>
        {status === 'Proxy' && (
          <Field label="Proxy given by" hint="Optional" htmlFor="record-proxy">
            <input id="record-proxy" value={proxyBy} onChange={(e) => setProxyBy(e.target.value.slice(0, 40))} className="field" />
          </Field>
        )}
        <Field label="Note" hint={`${note.length}/120`} htmlFor="record-note">
          <input
            id="record-note"
            value={note}
            onChange={(e) => setNote(e.target.value.slice(0, 120))}
            placeholder="Add a note…"
            className="field"
          />
        </Field>
      </Sheet>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this entry?"
          message="Your stats will update straight away."
          onConfirm={remove}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  )
}

export default RecordSheet
