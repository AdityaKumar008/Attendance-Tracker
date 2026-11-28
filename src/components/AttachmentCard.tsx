import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../db/db'
import type { ScheduleData } from '../types/attendance'
import { compressImage } from '../utils/image'
import { useToast } from '../context/toast'
import { useBackDismiss } from '../hooks/useBackDismiss'
import { useScrollLock } from '../hooks/useScrollLock'
import Sheet from './Sheet'
import ConfirmDialog from './ConfirmDialog'
import Icon from './Icon'
import { PrimaryButton } from './ui'

interface AttachmentCardProps {
  kind: 'timetable' | 'examSchedule'
  title: string
  hint: string
}

/** The free-form photo/text version of the timetable or date sheet (kept from v2). */
function AttachmentCard({ kind, title, hint }: AttachmentCardProps) {
  const toast = useToast()
  const record = useLiveQuery(() => db.schedules.where('kind').equals(kind).first().then((r) => r ?? null), [kind])
  const fileInput = useRef<HTMLInputElement>(null)
  const [viewer, setViewer] = useState(false)
  const [editText, setEditText] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [confirm, setConfirm] = useState<'image' | 'text' | null>(null)
  const [busy, setBusy] = useState(false)

  const upsert = async (patch: Partial<ScheduleData>) => {
    const updatedAt = new Date().toISOString()
    if (record?.id) await db.schedules.update(record.id, { ...patch, updatedAt })
    else await db.schedules.add({ kind, ...patch, updatedAt })
  }

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // let the same file be picked again
    if (!file) return
    setBusy(true)
    try {
      const dataUrl = await compressImage(file, 2200, 0.85)
      await upsert({ imageDataUrl: dataUrl })
      toast({ message: 'Photo saved' })
    } catch (err) {
      toast({ message: err instanceof Error ? err.message : 'Could not save that image.', tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  if (record === undefined) return <div className="card h-28 animate-pulse" />

  const hasImage = !!record?.imageDataUrl
  const hasText = !!record?.textContent
  const longText = (record?.textContent?.length ?? 0) > 280

  return (
    <section className="card overflow-hidden">
      <div className="flex items-center gap-3 p-4 pb-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-surface-2 text-accent-text">
          <Icon name="image" size={19} />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[14.5px] font-bold">{title}</p>
          <p className="truncate text-[12px] text-ink-3">
            {record?.updatedAt && (hasImage || hasText)
              ? `Updated ${new Date(record.updatedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`
              : hint}
          </p>
        </div>
      </div>

      {hasImage && (
        <button onClick={() => setViewer(true)} className="relative mx-4 mb-3 block overflow-hidden rounded-2xl bg-surface-2" style={{ width: 'calc(100% - 2rem)' }}>
          <img src={record!.imageDataUrl} alt={title} className="max-h-64 w-full object-cover object-top" />
          <span className="absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-1 text-[11.5px] font-semibold text-white">
            <Icon name="search" size={13} /> Tap to zoom
          </span>
        </button>
      )}

      {hasText && (
        <div className="mx-4 mb-3 rounded-2xl bg-surface-2 p-3.5">
          <p className={`text-[13.5px] leading-relaxed whitespace-pre-wrap ${!expanded && longText ? 'line-clamp-6' : ''}`}>
            {record!.textContent}
          </p>
          {longText && (
            <button onClick={() => setExpanded((x) => !x)} className="mt-1.5 text-[12.5px] font-semibold text-accent-text">
              {expanded ? 'Show less' : 'Show all'}
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-2 px-4 pb-4">
        <button
          onClick={() => fileInput.current?.click()}
          disabled={busy}
          className="pressable flex h-10 items-center gap-1.5 rounded-full bg-surface-2 px-3.5 text-[13px] font-semibold disabled:opacity-50"
        >
          <Icon name={busy ? 'refresh' : 'image'} size={16} className={busy ? 'animate-spin' : ''} />
          {busy ? 'Saving…' : hasImage ? 'Replace photo' : 'Add photo'}
        </button>
        <button
          onClick={() => setEditText(true)}
          className="pressable flex h-10 items-center gap-1.5 rounded-full bg-surface-2 px-3.5 text-[13px] font-semibold"
        >
          <Icon name="edit" size={16} />
          {hasText ? 'Edit text' : 'Add text'}
        </button>
        {hasImage && (
          <button
            onClick={() => setConfirm('image')}
            aria-label="Remove photo"
            className="pressable flex h-10 w-10 items-center justify-center rounded-full bg-surface-2 text-st-absent"
          >
            <Icon name="trash" size={16} />
          </button>
        )}
        <input ref={fileInput} type="file" accept="image/*" onChange={onFile} className="hidden" />
      </div>

      {viewer && hasImage && <ImageViewer src={record!.imageDataUrl!} alt={title} onClose={() => setViewer(false)} />}
      {editText && (
        <TextEditor
          title={title}
          initial={record?.textContent ?? ''}
          onClose={() => setEditText(false)}
          onSave={async (text) => {
            await upsert({ textContent: text || undefined })
            setEditText(false)
          }}
          onDelete={hasText ? () => setConfirm('text') : undefined}
        />
      )}
      {confirm && (
        <ConfirmDialog
          title={confirm === 'image' ? 'Remove photo?' : 'Delete text?'}
          message="This can't be undone."
          confirmLabel="Remove"
          onConfirm={async () => {
            await upsert(confirm === 'image' ? { imageDataUrl: undefined } : { textContent: undefined })
            setConfirm(null)
            setEditText(false)
          }}
          onCancel={() => setConfirm(null)}
        />
      )}
    </section>
  )
}

function TextEditor({
  title,
  initial,
  onClose,
  onSave,
  onDelete,
}: {
  title: string
  initial: string
  onClose: () => void
  onSave: (text: string) => void
  onDelete?: () => void
}) {
  const [text, setText] = useState(initial)
  return (
    <Sheet
      title={title}
      subtitle="Paste or type it in"
      onClose={onClose}
      tall
      footer={
        <div className="flex gap-2">
          {onDelete && (
            <button
              onClick={onDelete}
              aria-label="Delete text"
              className="pressable flex h-[52px] w-14 shrink-0 items-center justify-center rounded-2xl border border-line bg-surface-2 text-st-absent"
            >
              <Icon name="trash" size={18} />
            </button>
          )}
          <PrimaryButton onClick={() => onSave(text.trim())}>
            <Icon name="check" size={18} /> Save
          </PrimaryButton>
        </div>
      }
    >
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value.slice(0, 5000))}
        placeholder={'Mon  9:00  Maths  LT-1\nMon 10:00  Physics Lab…'}
        className="field h-[50dvh] resize-none font-mono text-[14px] leading-relaxed"
      />
      <p className="mt-1 px-1 text-right text-[11px] text-ink-3">{text.length}/5000</p>
    </Sheet>
  )
}

function ImageViewer({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) {
  useBackDismiss(onClose)
  useScrollLock()
  const [zoom, setZoom] = useState(false)
  return createPortal(
    <div className="overlay-in fixed inset-0 z-[85] flex flex-col bg-black">
      <div className="pt-safe flex shrink-0 items-center justify-between px-4 py-3 text-white">
        <p className="text-sm font-semibold">{alt}</p>
        <button onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
          <Icon name="x" size={20} />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        <img
          src={src}
          alt={alt}
          onClick={() => setZoom((z) => !z)}
          className={zoom ? 'block w-[250%] max-w-none' : 'mx-auto block h-full w-full object-contain'}
        />
      </div>
      <p className="pb-safe shrink-0 py-3 text-center text-[12px] text-white/60">Tap the image to {zoom ? 'fit' : 'zoom in'}</p>
    </div>,
    document.body,
  )
}

export default AttachmentCard
