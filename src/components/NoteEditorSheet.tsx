import { useRef, useState } from 'react'
import { db } from '../db/db'
import type { Note } from '../types/attendance'
import Sheet from './Sheet'
import ConfirmDialog from './ConfirmDialog'
import Icon from './Icon'
import { GhostButton, PrimaryButton } from './ui'

interface NoteEditorSheetProps {
  note?: Note
  onClose: () => void
}

/** Notes save automatically when the sheet is closed (Back, swipe or tap outside). */
function NoteEditorSheet({ note, onClose }: NoteEditorSheetProps) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')
  const [pinned, setPinned] = useState(!!note?.pinned)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const done = useRef(false)

  const dirty = title !== (note?.title ?? '') || body !== (note?.body ?? '') || pinned !== !!note?.pinned

  const saveAndClose = async () => {
    if (done.current) return
    done.current = true
    const t = title.trim()
    const b = body.trim()
    if (dirty && (t || b)) {
      const now = new Date().toISOString()
      if (note?.id) {
        await db.notes.update(note.id, { title: t, body: b, pinned: pinned ? 1 : 0, updatedAt: now })
      } else {
        await db.notes.add({ title: t, body: b, pinned: pinned ? 1 : 0, createdAt: now, updatedAt: now })
      }
    }
    onClose()
  }

  return (
    <>
      <Sheet
        tall
        onClose={saveAndClose}
        footer={
          <div className="flex gap-2">
            {note?.id && (
              <GhostButton danger onClick={() => setConfirmDelete(true)} className="w-14 shrink-0 px-0">
                <Icon name="trash" size={18} />
              </GhostButton>
            )}
            <GhostButton onClick={() => setPinned((p) => !p)} className={`w-14 shrink-0 px-0 ${pinned ? '!bg-accent !text-on-accent' : ''}`}>
              <Icon name="pushpin" size={18} />
            </GhostButton>
            <PrimaryButton onClick={saveAndClose} disabled={!title.trim() && !body.trim()}>
              <Icon name="check" size={18} />
              Done
            </PrimaryButton>
          </div>
        }
      >
        <div className="flex h-full flex-col">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value.slice(0, 80))}
            placeholder="Title"
            className="w-full bg-transparent text-[22px] font-extrabold tracking-tight outline-none placeholder:text-ink-3"
            style={{ fontSize: 22 }}
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value.slice(0, 10000))}
            autoFocus={!note}
            placeholder="Start writing…"
            className="mt-3 min-h-[40dvh] w-full flex-1 resize-none bg-transparent leading-relaxed outline-none placeholder:text-ink-3"
          />
          <p className="pt-2 text-right text-[11px] text-ink-3">
            {body.length.toLocaleString()}/10,000 · saved on this device
          </p>
        </div>
      </Sheet>

      {confirmDelete && (
        <ConfirmDialog
          title="Delete this note?"
          message="This can't be undone."
          onConfirm={async () => {
            done.current = true
            await db.notes.delete(note!.id!)
            setConfirmDelete(false)
            onClose()
          }}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  )
}

export default NoteEditorSheet
