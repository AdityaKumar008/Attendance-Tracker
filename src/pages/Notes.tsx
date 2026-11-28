import { useMemo, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { Note } from '../types/attendance'
import PageHeader from '../components/PageHeader'
import NoteEditorSheet from '../components/NoteEditorSheet'
import Icon from '../components/Icon'
import { EmptyState, PrimaryButton } from '../components/ui'

function Notes() {
  const notes = useLiveQuery(() => db.notes.toArray(), [])
  const [editing, setEditing] = useState<{ note?: Note } | null>(null)
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (notes ?? [])
      .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q))
      .sort((a, b) => b.pinned - a.pinned || (a.updatedAt < b.updatedAt ? 1 : -1))
  }, [notes, query])

  return (
    <div className="min-h-dvh pb-nav">
      <PageHeader
        eyebrow="Only on this device"
        title="Notes"
      />
      <main className="mx-auto max-w-lg px-5">
        {notes && notes.length > 0 && (
          <div className="relative mb-4">
            <Icon name="search" size={18} className="absolute top-1/2 left-4 -translate-y-1/2 text-ink-3" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}
              className="field !rounded-2xl !pl-11"
              enterKeyHint="search"
            />
          </div>
        )}

        {notes === undefined ? (
          <div className="card h-40 animate-pulse" />
        ) : notes.length === 0 ? (
          <EmptyState
            icon="note"
            title="No notes yet"
            text="Assignment deadlines, things a professor said, lab partners — jot it down."
            action={
              <PrimaryButton onClick={() => setEditing({})} className="!w-auto px-6">
                <Icon name="plus" size={18} /> New note
              </PrimaryButton>
            }
          />
        ) : list.length === 0 ? (
          <EmptyState icon="search" title="No matches" text={`Nothing found for "${query}".`} />
        ) : (
          <div className="columns-2 gap-3">
            <button
              onClick={() => setEditing({})}
              className="pressable mb-3 flex w-full break-inside-avoid flex-col items-start gap-6 rounded-3xl hero-gradient p-4 text-left"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black/10">
                <Icon name="plus" size={20} strokeWidth={2.6} />
              </span>
              <span className="text-[15px] font-bold">New note</span>
            </button>
            {list.map((n) => (
              <button
                key={n.id}
                onClick={() => setEditing({ note: n })}
                className="card rise pressable mb-3 block w-full break-inside-avoid p-4 text-left"
              >
                <div className="flex items-start gap-2">
                  {n.title && <p className="min-w-0 flex-1 text-[15px] font-bold leading-snug break-words">{n.title}</p>}
                  {n.pinned === 1 && <Icon name="pushpin" size={15} className="mt-0.5 ml-auto shrink-0 text-accent-text" />}
                </div>
                {n.body && (
                  <p className={`line-clamp-[9] text-[13px] leading-relaxed whitespace-pre-wrap break-words text-ink-2 ${n.title ? 'mt-1.5' : ''}`}>
                    {n.body}
                  </p>
                )}
                <p className="mt-3 text-[11px] font-medium text-ink-3">
                  {new Date(n.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
              </button>
            ))}
          </div>
        )}
      </main>

      {editing && <NoteEditorSheet note={editing.note} onClose={() => setEditing(null)} />}
    </div>
  )
}

export default Notes
