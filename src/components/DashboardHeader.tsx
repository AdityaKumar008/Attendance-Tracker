interface DashboardHeaderProps {
  name: string
  branch: string
  semester: string
  onMenuClick: () => void
  onHeaderBackgroundClick?: () => void
  hideBorder?: boolean
  onSearchClick?: () => void
}

function DashboardHeader({ name, branch, semester, onMenuClick, onHeaderBackgroundClick, onSearchClick, hideBorder }: DashboardHeaderProps) {
  return (
    <header
      onClick={onHeaderBackgroundClick}
      className={`sticky top-0 z-[60] flex items-center justify-between px-4 py-4 bg-bg-primary ${hideBorder ? '' : 'border-b border-border'}`}
    >
      <button
        onClick={(e) => {
          e.stopPropagation()
          onMenuClick()
        }}
        className="p-2 -ml-2 text-text-primary"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <div className="text-center">
        <p className="text-text-primary font-semibold text-base">{name}</p>
        <p className="text-text-secondary text-xs">{branch}</p>
        <p className="text-text-secondary text-xs">{semester}</p>
      </div>

            <button
        onClick={(e) => {
          e.stopPropagation()
          onSearchClick?.()
        }}
        className="p-2 -mr-2 text-text-primary"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.5" y2="16.5" />
        </svg>
      </button>
    </header>
  )
}

export default DashboardHeader