import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from './Icon'

interface PageHeaderProps {
  title: ReactNode
  eyebrow?: ReactNode
  right?: ReactNode
  /** show a back button (sub pages) */
  back?: boolean | string
  /** allow a long title to wrap onto two lines */
  wrap?: boolean
}

/** Sticky page header that respects the phone's status-bar inset. */
function PageHeader({ title, eyebrow, right, back, wrap }: PageHeaderProps) {
  const navigate = useNavigate()

  const goBack = () => {
    if (typeof back === 'string') {
      navigate(back)
      return
    }
    // Opened directly (e.g. from the home-screen shortcut) – there is nothing to go back to.
    const idx = (window.history.state as { idx?: number } | null)?.idx ?? 0
    if (idx > 0) navigate(-1)
    else navigate('/', { replace: true })
  }

  return (
    <header className="pt-safe sticky top-0 z-40 bg-bg/85 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[68px] max-w-lg items-center gap-3 px-5 py-3">
        {back && (
          <button
            onClick={goBack}
            aria-label="Back"
            className="pressable -ml-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface"
          >
            <Icon name="chevron-left" size={22} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          {eyebrow && <p className="truncate text-[13px] font-medium text-ink-2">{eyebrow}</p>}
          <h1
            className={`font-extrabold tracking-tight ${
              wrap ? 'line-clamp-2 text-[22px] leading-[1.15]' : 'truncate text-[26px] leading-tight'
            }`}
          >
            {title}
          </h1>
        </div>
        {right && <div className="flex shrink-0 items-center gap-2">{right}</div>}
      </div>
    </header>
  )
}

export default PageHeader
