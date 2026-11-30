import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useBackDismiss } from '../hooks/useBackDismiss'
import { useScrollLock } from '../hooks/useScrollLock'
import Icon from './Icon'

interface ConfirmDialogProps {
  title: string
  message: ReactNode
  confirmLabel?: string
  tone?: 'danger' | 'default'
  onConfirm: () => void
  onCancel: () => void
}

function ConfirmDialog({ title, message, confirmLabel = 'Delete', tone = 'danger', onConfirm, onCancel }: ConfirmDialogProps) {
  useBackDismiss(onCancel)
  useScrollLock()

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center px-6" role="alertdialog" aria-modal="true" aria-label={title}>
      <button aria-label="Cancel" className="overlay-in absolute inset-0 cursor-default bg-black/60" onClick={onCancel} />
      <div className="dialog-in relative w-full max-w-sm rounded-[28px] border border-line bg-surface p-6">
        <div
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl ${
            tone === 'danger' ? 'bg-st-absent/12 text-st-absent' : 'bg-accent/20 text-accent-text'
          }`}
        >
          <Icon name={tone === 'danger' ? 'trash' : 'info'} size={22} />
        </div>
        <h3 className="text-lg leading-snug font-bold break-words">{title}</h3>
        <div className="mt-1.5 text-sm leading-relaxed break-words text-ink-2">{message}</div>
        <div className="mt-6 flex gap-3">
          <button onClick={onCancel} className="pressable h-12 flex-1 rounded-2xl bg-surface-2 text-sm font-semibold">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`pressable h-12 flex-1 rounded-2xl text-sm font-bold ${
              tone === 'danger' ? 'bg-st-absent text-white' : 'bg-accent text-on-accent'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default ConfirmDialog
