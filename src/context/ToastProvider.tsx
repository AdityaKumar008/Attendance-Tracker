import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { ToastContext, type ToastOptions } from './toast'
import Icon from '../components/Icon'

interface ActiveToast extends ToastOptions {
  id: number
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ActiveToast | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const show = useCallback((opts: ToastOptions) => {
    window.clearTimeout(timer.current)
    const id = Date.now()
    setToast({ ...opts, id })
    timer.current = window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), opts.duration ?? 4000)
  }, [])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-layer pointer-events-none fixed inset-x-0 z-[90] flex justify-center px-4">
        {toast && (
          <div
            key={toast.id}
            role="status"
            className="toast-in pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-bg shadow-xl"
          >
            {toast.tone === 'error' ? (
              <Icon name="alert" size={18} className="shrink-0 text-st-absent" />
            ) : (
              <Icon name="check" size={18} className="shrink-0 text-accent-text-inv" />
            )}
            <p className="flex-1 text-sm font-medium leading-snug">{toast.message}</p>
            {toast.actionLabel && (
              <button
                onClick={() => {
                  toast.onAction?.()
                  setToast(null)
                }}
                className="shrink-0 rounded-lg px-2 py-1 text-sm font-bold text-accent-text-inv"
              >
                {toast.actionLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </ToastContext.Provider>
  )
}
