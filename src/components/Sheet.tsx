import { useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useBackDismiss } from '../hooks/useBackDismiss'
import { useScrollLock } from '../hooks/useScrollLock'
import Icon from './Icon'

interface SheetProps {
  title?: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  /** Taller sheet for editors */
  tall?: boolean
}

/** Bottom sheet: slides up, closes on backdrop tap, swipe down, or the phone's Back button. */
function Sheet({ title, subtitle, onClose, children, footer, tall }: SheetProps) {
  useBackDismiss(onClose)
  useScrollLock()

  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startY = useRef<number | null>(null)

  const onTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY
    setDragging(true)
  }
  const onTouchMove = (e: React.TouchEvent) => {
    if (startY.current === null) return
    setDragY(Math.max(0, e.touches[0].clientY - startY.current))
  }
  const onTouchEnd = () => {
    if (dragY > 90) onClose()
    else setDragY(0)
    startY.current = null
    setDragging(false)
  }

  return createPortal(
    <div className="fixed inset-0 z-[70] flex flex-col justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button aria-label="Close" className="overlay-in absolute inset-0 cursor-default bg-black/55 backdrop-blur-[2px]" onClick={onClose} />
      <div
        className={`sheet-in relative mx-auto flex w-full max-w-lg flex-col rounded-t-[28px] border-t border-line bg-surface ${
          tall ? 'h-[92dvh]' : 'max-h-[92dvh]'
        }`}
        style={{
          transform: dragY ? `translateY(${dragY}px)` : undefined,
          transition: dragging ? 'none' : 'transform 0.2s ease',
        }}
      >
        <div className="shrink-0 touch-none px-5 pt-2.5" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-surface-3" />
          {(title || subtitle) && (
            <div className="flex items-start gap-3 pb-3">
              <div className="min-w-0 flex-1">
                {title && <h2 className="text-lg leading-tight font-bold break-words">{title}</h2>}
                {subtitle && <p className="mt-0.5 line-clamp-2 text-[13px] break-words text-ink-2">{subtitle}</p>}
              </div>
              <button
                onClick={onClose}
                aria-label="Close"
                className="pressable -mr-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface-2 text-ink-2"
              >
                <Icon name="x" size={18} />
              </button>
            </div>
          )}
        </div>
        <div
          className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pt-1 pb-6"
          onFocus={(e) => {
            const el = e.target as HTMLElement
            if (!el.matches('input, textarea, select')) return
            // wait for the keyboard to finish resizing the screen
            window.setTimeout(() => el.scrollIntoView({ block: 'center', behavior: 'smooth' }), 320)
          }}
        >
          {children}
        </div>
        {footer && <div className="shrink-0 border-t border-line px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+14px)]">{footer}</div>}
        {!footer && <div className="pb-safe shrink-0" />}
      </div>
    </div>,
    document.body,
  )
}

export default Sheet
