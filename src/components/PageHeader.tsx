import type { ReactNode } from 'react'
import { useDrawer } from '../context/DrawerContext'

interface PageHeaderProps {
  title: string
  subtitle?: string
  right?: ReactNode
}

function PageHeader({ title, subtitle, right }: PageHeaderProps) {
  const { toggle, close } = useDrawer()

  return (
    <header
      onClick={close}
      className="sticky top-0 z-[60] flex items-center gap-3 px-4 h-[72px] bg-bg-primary text-text-primary"
    >
      <button
        onClick={(e) => {
          e.stopPropagation()
          toggle()
        }}
        className="w-10 h-10 shrink-0 rounded-xl bg-bg-card border border-border flex items-center justify-center text-text-primary shadow-sm"
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="flex-1 min-w-0">
        <p className="font-bold text-xl leading-tight">{title}</p>
        {subtitle && <p className="text-text-secondary text-[11px] leading-tight mt-0.5">{subtitle}</p>}
      </div>

      {right}
    </header>
  )
}

export default PageHeader